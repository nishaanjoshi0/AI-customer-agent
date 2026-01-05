import { useCallback } from 'react'
import { Upload } from 'lucide-react'

interface UploadZoneProps {
    onFileSelect: (file: File) => void
}

export function UploadZone({ onFileSelect }: UploadZoneProps) {
    const handleDrop = useCallback(
        (e: React.DragEvent<HTMLDivElement>) => {
            e.preventDefault()
            e.stopPropagation()
            const file = e.dataTransfer.files[0]
            if (file && file.type === 'text/csv') {
                onFileSelect(file)
            }
        },
        [onFileSelect]
    )

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault()
        e.stopPropagation()
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.[0]) {
            onFileSelect(e.target.files[0])
        }
    }

    return (
        <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            className="border-2 border-dashed border-slate-300 rounded-xl p-12 text-center hover:border-indigo-500 hover:bg-slate-50 transition-colors cursor-pointer group"
        >
            <input
                type="file"
                accept=".csv"
                onChange={handleChange}
                className="hidden"
                id="file-upload"
            />
            <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center">
                <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Upload size={32} />
                </div>
                <h3 className="text-lg font-medium text-slate-700">Upload your CSV file</h3>
                <p className="text-slate-500 mt-2">Drag and drop or click to browse</p>
                <p className="text-xs text-slate-400 mt-4">Supported format: .csv</p>
            </label>
        </div>
    )
}
