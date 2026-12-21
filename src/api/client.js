// 모든 WAS 호출이 지나가는 단일 진입점.
// 인증은 WAS가 내려주는 HttpOnly 세션 쿠키로만 한다. JS는 토큰을 저장하거나 붙이지 않는다.

let lastTraceId = null
export const getLastTraceId = () => lastTraceId

// 401/403 처리는 라우터를 아는 쪽(app/main.jsx)에서 등록한다.
const handlers = { onUnauthorized: null, onForbidden: null }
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

const STATUS_MESSAGES = {
  400: '입력값을 확인해 주세요.',
  401: '로그인이 필요합니다.',
  403: '이 화면에 접근할 권한이 없습니다.',
  404: '요청한 정보를 찾을 수 없습니다.',
  409: '이미 처리되었거나 다른 데이터와 충돌합니다.',
  429: '요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.',
}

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
    response = await fetch('/api' + path + search, {
      method,
      credentials: 'same-origin',
      headers: {
        Accept: 'application/json, application/problem+json',
        'Accept-Language': 'ko',
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    })
  } catch (networkErr) {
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
    const error = new ApiError(response.status, data, messageOf(response.status, data))
    if (response.status === 401 && !silent401) handlers.onUnauthorized?.()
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

export function reportClientError(level, message, url, stack) {
  const now = Date.now()
  if (now - lastClientErrorAt < CLIENT_ERROR_RATE_LIMIT_MS) return
  lastClientErrorAt = now

  fetch('/api/client-errors', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      level: String(level || 'error').slice(0, 20),
      message: String(message || '').slice(0, 2000),
      url: String(url || '').slice(0, 500),
      stack: String(stack || '').slice(0, 4000),
      timestamp: new Date().toISOString(),
    }),
  }).catch(() => { /* 오류 보고 자체 실패는 무시 */ })
}
