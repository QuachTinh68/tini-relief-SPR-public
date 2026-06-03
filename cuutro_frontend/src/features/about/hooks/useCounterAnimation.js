import { useEffect, useState } from 'react'

export default function useCounterAnimation(targetValues = [], enabled = true) {
  const targetKey = targetValues.join('|')
  const [values, setValues] = useState(() => targetValues.map(() => 0))

  useEffect(() => {
    if (!enabled || !targetValues.length) {
      setValues(targetValues.map(() => 0))
      return undefined
    }

    setValues(targetValues.map(() => 0))
    const timers = []

    targetValues.forEach((target, index) => {
      let current = 0
      const timer = setInterval(() => {
        current += 1
        setValues((prev) => {
          const next = [...prev]
          next[index] = Math.min(current, target)
          return next
        })
        if (current >= target) clearInterval(timer)
      }, 150)
      timers.push(timer)
    })

    return () => timers.forEach((timer) => clearInterval(timer))
  }, [enabled, targetKey, targetValues])

  return values
}
