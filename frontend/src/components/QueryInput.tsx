import { Send } from 'lucide-react'
import { useState } from 'react'

interface QueryInputProps {
    onQuery: (query: string) => void
    isLoading?: boolean
}

export function QueryInput({ onQuery, isLoading }: QueryInputProps) {
    const [value, setValue] = useState('')

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (value.trim()) {
            onQuery(value)
            setValue('')
        }
    }

    return (
        <form onSubmit={handleSubmit} className="relative">
            <input
                type="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Ask a question about your data (e.g., 'What is the total sales by region?')..."
                className="w-full pl-6 pr-14 py-4 rounded-xl border border-slate-200 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-lg"
                disabled={isLoading}
            />
            <button
                type="submit"
                disabled={!value.trim() || isLoading}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
                <Send size={20} />
            </button>
        </form>
    )
}
