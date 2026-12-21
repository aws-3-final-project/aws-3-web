import { useState } from 'react'

export function SearchBar({ defaultValue = '', placeholder, onSearch, large = false }) {
  const [value, setValue] = useState(defaultValue)
  return (
    <form
      className={'searchbar' + (large ? ' searchbar-lg' : '')}
      role="search"
      onSubmit={(event) => { event.preventDefault(); onSearch(value.trim()) }}
    >
      <input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        maxLength={150}
      />
      <button type="submit" className="btn">검색</button>
    </form>
  )
}
