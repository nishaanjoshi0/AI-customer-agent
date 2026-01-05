import { useState } from 'react'
import { UploadZone } from './components/UploadZone'
import { QueryInput } from './components/QueryInput'
import { DataVisualization } from './components/DataVisualization'
import { Hero } from './components/Hero'
import { FileSpreadsheet, X } from 'lucide-react'

function App() {
  const [step, setStep] = useState<'upload' | 'ready' | 'analyze'>('upload')
  const [file, setFile] = useState<File | null>(null)
  const [uploadedFilename, setUploadedFilename] = useState<string | null>(null)
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [explanation, setExplanation] = useState('')
  const [chartType, setChartType] = useState<'bar' | 'line'>('bar')
  const [error, setError] = useState<string | null>(null)

  const handleUpload = async (uploadedFile: File) => {
    setLoading(true)
    setError(null)
    const formData = new FormData()
    formData.append('file', uploadedFile)

    try {
      const res = await fetch('http://127.0.0.1:8000/upload', {
        method: 'POST',
        body: formData,
      })
      if (!res.ok) throw new Error('Upload failed')
      const data = await res.json()
      setFile(uploadedFile)
      setUploadedFilename(data.filename)
      setStep('ready')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleQuery = async (query: string) => {
    if (!uploadedFilename) return
    setLoading(true)
    setError(null)
    setExplanation('')
    setData([])

    try {
      const res = await fetch('http://127.0.0.1:8000/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: uploadedFilename, question: query }),
      })
      if (!res.ok) {
        const errData = await res.json()
        throw new Error(errData.detail || 'Query failed')
      }
      const result = await res.json()
      setData(result.data)
      setExplanation(result.answer)
      setChartType(result.chartType === 'line' ? 'line' : 'bar')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const startAnalysis = () => {
    setStep('analyze')
  }

  const reset = () => {
    setFile(null)
    setUploadedFilename(null)
    setData([])
    setExplanation('')
    setStep('upload')
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans text-slate-900 selection:bg-indigo-100 selection:text-indigo-900">
      {/* Navbar */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={reset}>
            <div className="w-9 h-9 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-200">
              <span className="text-lg">AI</span>
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700 tracking-tight">
              Natural-Language Analyst
            </h1>
          </div>
          {step !== 'upload' && (
            <button onClick={reset} className="text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors">
              Start Over
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 w-full flex flex-col items-center justify-center p-4">

        {/* STEP 1: UPLOAD */}
        {step === 'upload' && (
          <div className="max-w-5xl mx-auto w-full animate-in fade-in slide-in-from-bottom-4 duration-700 flex flex-col gap-12 py-12">
            <Hero />
            <div className="max-w-xl mx-auto w-full bg-white p-8 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 ring-4 ring-slate-50">
              <h3 className="text-center text-lg font-semibold text-slate-900 mb-6">Start Analysis</h3>
              <UploadZone onFileSelect={handleUpload} />
            </div>
          </div>
        )}

        {/* STEP 2: READY / CONFIRMATION */}
        {step === 'ready' && file && (
          <div className="max-w-xl w-full mx-auto animate-in zoom-in-95 duration-500">
            <div className="bg-white p-10 rounded-3xl shadow-2xl shadow-indigo-100 border border-slate-100 text-center space-y-8">
              <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <FileSpreadsheet className="w-10 h-10" />
              </div>

              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-slate-900">Data Uploaded Successfully!</h2>
                <p className="text-slate-600 text-lg">{file.name} is ready for analysis.</p>
                <p className="text-sm text-slate-400">{(file.size / 1024).toFixed(1)} KB • CSV Format</p>
              </div>

              <button
                onClick={startAnalysis}
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white text-lg font-semibold rounded-xl shadow-lg shadow-indigo-200 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                Start AI Analysis
              </button>

              <button onClick={reset} className="text-slate-400 hover:text-slate-600 text-sm font-medium">
                Upload a different file
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: ANALYZE DASHBOARD */}
        {step === 'analyze' && (
          <div className="w-full max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700 py-8 px-4">

            {/* Header / Context Bar */}
            <div className="flex items-center justify-between bg-white px-8 py-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center border border-indigo-100">
                  <FileSpreadsheet className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-800">Analysis Dashboard</h2>
                  <p className="text-sm text-slate-500"> analyzing <span className="font-medium text-slate-700">{file?.name}</span></p>
                </div>
              </div>
              <div className="hidden sm:block">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  AI Agent Active
                </span>
              </div>
            </div>

            {/* Chat Interface */}
            <div className="max-w-3xl mx-auto w-full sticky top-24 z-30">
              <div className="bg-white/80 backdrop-blur-sm p-4 rounded-2xl shadow-lg ring-1 ring-slate-900/5 border border-white/50">
                <QueryInput onQuery={handleQuery} isLoading={loading} />
              </div>
            </div>

            {/* Error Display */}
            {error && (
              <div className="max-w-3xl mx-auto w-full bg-red-50 text-red-700 px-6 py-4 rounded-2xl border border-red-200 flex items-start gap-3 animate-in slide-in-from-top-2">
                <X className="w-5 h-5 mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            {/* Empty State or Results */}
            {data.length === 0 && !loading && !error && !explanation ? (
              <div className="text-center py-20 opacity-50">
                <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <span className="text-4xl">👋</span>
                </div>
                <h3 className="text-xl font-medium text-slate-900">Ask a question to begin</h3>
                <p className="text-slate-500 mt-2">Try "Show me the top 5 rows" or "Plot sales over time"</p>
              </div>
            ) : (
              <DataVisualization data={data} explanation={explanation} chartType={chartType} loading={loading} />
            )}
          </div>
        )}
      </main>
    </div>
  )
}

export default App
