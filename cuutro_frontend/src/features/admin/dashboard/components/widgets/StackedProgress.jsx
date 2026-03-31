export default function StackedProgress({ input, output, stock }) {
  return (
    <div className="ad-stacked-track">
      <span className="ad-stk-input" style={{ width: `${input}%` }} />
      <span className="ad-stk-output" style={{ width: `${output}%` }} />
      <span className="ad-stk-stock" style={{ width: `${stock}%` }} />
    </div>
  )
}

