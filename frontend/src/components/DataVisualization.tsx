import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    LineChart,
    Line,
} from 'recharts'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

interface DataVisualizationProps {
    data: any[]
    explanation?: string
    chartType?: 'bar' | 'line'
    loading?: boolean
}

export function DataVisualization({ data, explanation, chartType = 'bar', loading }: DataVisualizationProps) {
    if (loading) {
        return (
            <div className="animate-pulse space-y-4 max-w-5xl mx-auto w-full">
                <div className="h-64 bg-slate-100 rounded-2xl"></div>
                <div className="h-24 bg-slate-100 rounded-2xl"></div>
            </div>
        )
    }

    if (!data || data.length === 0) return null

    const keys = Object.keys(data[0])
    const xAxisKey = keys[0]
    const dataKeys = keys.slice(1).filter(k => typeof data[0][k] === 'number')

    return (
        <div className="space-y-8 w-full max-w-6xl mx-auto pb-20">
            {/* Explanation Section */}
            {explanation && (
                <div className="bg-white border border-slate-200 p-8 rounded-2xl shadow-sm transition-all hover:shadow-md">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="h-8 w-8 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center">
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" /></svg>
                        </div>
                        <h3 className="text-xl font-bold text-slate-800">Analysis</h3>
                    </div>

                    <div className="prose prose-indigo max-w-none text-slate-700 leading-relaxed markdown-content">
                        <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={{
                                table: ({ node, ...props }) => <div className="overflow-x-auto my-4"><table className="min-w-full divide-y divide-slate-200 border border-slate-200 rounded-lg" {...props} /></div>,
                                thead: ({ node, ...props }) => <thead className="bg-slate-50" {...props} />,
                                th: ({ node, ...props }) => <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider" {...props} />,
                                td: ({ node, ...props }) => <td className="px-6 py-3 whitespace-nowrap text-sm text-slate-600 border-t border-slate-100" {...props} />,
                                strong: ({ node, ...props }) => <strong className="font-bold text-slate-900" {...props} />,
                                ul: ({ node, ...props }) => <ul className="list-disc pl-5 space-y-1 my-2" {...props} />,
                                li: ({ node, ...props }) => <li className="text-slate-700" {...props} />,
                            }}
                        >
                            {explanation}
                        </ReactMarkdown>
                    </div>
                </div>
            )}

            {/* Chart Section */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-8">
                    <h3 className="text-lg font-bold text-slate-800">Visualizer</h3>
                    <div className="flex gap-2 text-sm">
                        <span className="px-3 py-1 bg-slate-100 rounded-full text-slate-600 font-medium capitalize">{chartType} Chart</span>
                    </div>
                </div>
                <div className="h-[400px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        {chartType === 'line' ? (
                            <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                <XAxis
                                    dataKey={xAxisKey}
                                    tick={{ fill: '#64748B', fontSize: 12 }}
                                    axisLine={false}
                                    tickLine={false}
                                    dy={10}
                                />
                                <YAxis
                                    tick={{ fill: '#64748B', fontSize: 12 }}
                                    axisLine={false}
                                    tickLine={false}
                                    dx={-10}
                                />
                                <Tooltip
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    cursor={{ stroke: '#6366f1', strokeWidth: 1 }}
                                />
                                <Legend wrapperStyle={{ paddingTop: '20px' }} />
                                {dataKeys.map((key, i) => (
                                    <Line
                                        key={key}
                                        type="monotone"
                                        dataKey={key}
                                        stroke={`hsl(${i * 60 + 230}, 85%, 60%)`}
                                        strokeWidth={3}
                                        dot={{ r: 4, strokeWidth: 2, fill: '#fff' }}
                                        activeDot={{ r: 6, strokeWidth: 0 }}
                                    />
                                ))}
                            </LineChart>
                        ) : (
                            <BarChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                <XAxis
                                    dataKey={xAxisKey}
                                    tick={{ fill: '#64748B', fontSize: 12 }}
                                    axisLine={false}
                                    tickLine={false}
                                    dy={10}
                                />
                                <YAxis
                                    tick={{ fill: '#64748B', fontSize: 12 }}
                                    axisLine={false}
                                    tickLine={false}
                                    dx={-10}
                                />
                                <Tooltip
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    cursor={{ fill: '#F1F5F9' }}
                                />
                                <Legend wrapperStyle={{ paddingTop: '20px' }} />
                                {dataKeys.map((key, i) => (
                                    <Bar
                                        key={key}
                                        dataKey={key}
                                        fill={`hsl(${i * 60 + 230}, 85%, 60%)`}
                                        radius={[6, 6, 0, 0]}
                                        maxBarSize={60}
                                    />
                                ))}
                            </BarChart>
                        )}
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Data Table Section */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <h3 className="text-lg font-bold text-slate-800">Raw Data</h3>
                    <span className="text-sm text-slate-500 font-medium">{data.length} rows</span>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                                {keys.map((key) => (
                                    <th key={key} className="px-6 py-4 font-semibold text-slate-700 whitespace-nowrap">{key}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {data.map((row, i) => (
                                <tr key={i} className="hover:bg-slate-50/80 transition-colors">
                                    {keys.map((key) => (
                                        <td key={key} className="px-6 py-4 whitespace-nowrap">{row[key]}</td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}
