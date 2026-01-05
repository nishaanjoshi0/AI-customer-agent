import { Database, BarChart3, Sparkles } from 'lucide-react'

export function Hero() {
    return (
        <div className="text-center py-16 px-4">
            <div className="max-w-3xl mx-auto space-y-6">
                <h2 className="text-5xl font-extrabold text-slate-900 tracking-tight">
                    Your Data, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">Decoded</span>.
                </h2>
                <p className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
                    Upload your CSV and get instant answers. No SQL required—just ask questions and let our AI Analyst generate queries, visuals, and insights for you.
                </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto mt-16 text-left">
                <FeatureCard
                    icon={<Database className="w-6 h-6 text-indigo-600" />}
                    title="NL to SQL"
                    description="Translates plain English questions into optimized DuckDB SQL queries instantly."
                />
                <FeatureCard
                    icon={<BarChart3 className="w-6 h-6 text-violet-600" />}
                    title="Smart Visuals"
                    description="Automatically selects the best chart type to visualize your specific data answer."
                />
                <FeatureCard
                    icon={<Sparkles className="w-6 h-6 text-fuchsia-600" />}
                    title="Deep Analysis"
                    description="Get professional, context-aware explanations with key insights and trends."
                />
            </div>
        </div>
    )
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
            <div className="h-12 w-12 bg-slate-50 rounded-xl flex items-center justify-center mb-4">
                {icon}
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">{title}</h3>
            <p className="text-slate-600 leading-relaxed">{description}</p>
        </div>
    )
}
