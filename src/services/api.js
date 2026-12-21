export async function fetchDailyQuote() {
  const response = await fetch('https://dummyjson.com/quotes/random')
  if (!response.ok) throw new Error('Could not load the daily quote')
  return response.json()
}
