import {useRef} from "react";
function SearchIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.3-4.3" />
    </svg>
  );
}

function Filters({
  
  categories,
  selectedCategory,
  onSelectCategory,
  search,
  onSearchChange,
 
}) {
   const inputRef = useRef(null);
  return (
    <div className="filters">
      <div className="search-box">
        <button
  type="button"
  className="search-icon"
  aria-label="Search"
  onClick={() => inputRef.current.focus()}
>
  <SearchIcon />
</button>

<input
ref={inputRef}
 className="search-input"
type="text"
placeholder="Search for sneakers, jackets, jeans..."
value={search}
onChange={(e) => onSearchChange(e.target.value)}
/>

{search && (<button
className="search-clear"
aria-label="Clear search"
 onClick={() => onSearchChange("")}
>
 ×
</button>
)}
</div>

<div className="chips">
<button
className={selectedCategory === "all" ? "chip active" : "chip"}
onClick={() => onSelectCategory("all")}
>
All
</button>

{categories.map((category) => (
<button
key={category.id}
className={selectedCategory === category.id ? "chip active" : "chip"}
onClick={() => onSelectCategory(category.id)}
>
{category.name}
</button>
 ))}
</div>
</div>
);
}

export default Filters;