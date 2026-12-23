// 모든 WAS 호출이 지나가는 단일 진입점.
// 인증은 WAS가 내려주는 HttpOnly 세션 쿠키(VITAPET_SESSION, Spring Session Redis)로 한다.
// 변경 요청(POST·PUT·PATCH·DELETE)에는 GET /api/auth/csrf로 받은 토큰을 헤더로 붙인다.

let lastTraceId = null
export const getLastTraceId = () => lastTraceId

// 401/403 처리와 로그인 여부 판단은 라우터·스토어를 아는 쪽(app/main.jsx)에서 등록한다.
const handlers = { onUnauthorized: null, onForbidden: null, isAuthenticated: () => false }
export function configureClient(next) {
  Object.assign(handlers, next)
}

export class ApiError extends Error {
  constructor(status, problem, message, options) {
    super(message, options)
    this.name = 'ApiError'
    this.status = status
    this.problem = problem
    // ProblemDetail errors[{field, code, message}] → { field: message }
    this.fieldErrors = Object.fromEntries(
      (Array.isArray(problem?.errors) ? problem.errors : [])
        .filter((item) => item?.field && item?.message)
        .map((item) => [item.field, item.message]),
    )
  }
}

// ── CSRF 토큰 ──
// 세션에 묶여 있으므로 로그인·로그아웃으로 세션이 바뀌면 resetCsrf()로 버리고 다시 받는다.
let csrf = null
let csrfPending = null

export function resetCsrf() {
  csrf = null
  csrfPending = null
}

async function getCsrf() {
  if (csrf) return csrf
  csrfPending ??= fetch('/api/auth/csrf', { credentials: 'same-origin', cache: 'no-store' })
    .then(async (response) => {
      if (!response.ok) throw new ApiError(response.status, null, messageOf(response.status, null))
      const { headerName, token } = await response.json()
      csrf = { headerName, token }
      return csrf
    })
    .finally(() => { csrfPending = null })
  return csrfPending
}

const isUnsafe = (method) => !['GET', 'HEAD', 'OPTIONS'].includes(method.toUpperCase())
const isCsrfFailure = (status, problem) => status === 403 && /csrf/i.test(problem?.title || '')

const STATUS_MESSAGES = {
  400: '입력값을 확인해 주세요.',
  401: '로그인이 필요합니다.',
  403: '이 화면에 접근할 권한이 없습니다.',
  404: '요청한 정보를 찾을 수 없습니다.',
  409: '이미 처리되었거나 다른 데이터와 충돌합니다.',
  429: '요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.',
  503: '서비스가 잠시 불안정합니다. 잠시 후 다시 시도해 주세요.',
}
const CSRF_MESSAGE = '보안 확인이 만료되었습니다. 다시 시도해 주세요.'

function messageOf(status, problem) {
  const detail = problem?.detail
  // WAS가 영어 기본 문구를 주는 경우는 한국어 안내로 바꾼다.
  if (detail && !/^(Validation failed|Internal server error|The request conflicts)/.test(detail)) return detail
  return STATUS_MESSAGES[status] || '요청을 처리하지 못했습니다. (HTTP ' + status + ')'
}

export async function request(path, { method = 'GET', body, query, silent401 = false } = {}) {
  const search = query ? toSearch(query) : ''
  let response
  try {
    const token = isUnsafe(method) ? await getCsrf() : null
    response = await fetch('/api' + path + search, {
      method,
      credentials: 'same-origin',
      cache: 'no-store',
      headers: {
        Accept: 'application/json, application/problem+json',
        'Accept-Language': 'ko',
        ...(token ? { [token.headerName]: token.token } : {}),
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    })
  } catch (networkErr) {
    if (networkErr instanceof ApiError) throw networkErr
    throw new ApiError(0, null, '서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.', { cause: networkErr })
  }

  lastTraceId = response.headers.get('X-Trace-Id') || lastTraceId

  const raw = await response.text()
  let data = null
  if (raw) {
    try { data = JSON.parse(raw) }
    catch {
      if (response.ok) throw new ApiError(response.status, null, '서버 응답을 읽을 수 없습니다.')
    }
  }

  if (!response.ok) {
    // CSRF 실패는 권한 문제가 아니다. 토큰만 버리고, 변경 요청은 자동 재전송하지 않는다(WAS 지침).
    if (isCsrfFailure(response.status, data)) {
      resetCsrf()
      throw new ApiError(response.status, data, CSRF_MESSAGE)
    }
    const error = new ApiError(response.status, data, messageOf(response.status, data))
    if (response.status === 401) {
      resetCsrf()
      if (!silent401) handlers.onUnauthorized?.()
    }
    if (response.status === 403) handlers.onForbidden?.()
    throw error
  }
  return data
}

function toSearch(query) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value !== '' && value !== undefined && value !== null) params.set(key, String(value))
  }
  const text = params.toString()
  return text ? '?' + text : ''
}

export const pathId = (value) => encodeURIComponent(String(value))

// ── 프론트 오류 보고 (/api/client-errors) ──
const CLIENT_ERROR_RATE_LIMIT_MS = 5000
let lastClientErrorAt = 0

// 로그인한 사용자만 보낸다. 비로그인 상태에서 보내면 CSRF 토큰 발급 때문에 Redis 세션이 생긴다(WAS 정책).
export function reportClientError(level, message, url, stack) {
  if (!handlers.isAuthenticated()) return
  const now = Date.now()
  if (now - lastClientErrorAt < CLIENT_ERROR_RATE_LIMIT_MS) return
  lastClientErrorAt = now

  getCsrf().then((token) => fetch('/api/client-errors', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', [token.headerName]: token.token },
    body: JSON.stringify({
      level: String(level || 'error').slice(0, 20),
      message: String(message || '').slice(0, 2000),
      url: String(url || '').slice(0, 500),
      stack: String(stack || '').slice(0, 4000),
      timestamp: new Date().toISOString(),
    }),
  })).catch(() => { /* 오류 보고 자체 실패는 무시 */ })
}
