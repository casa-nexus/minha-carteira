import { useStore } from '@/store/store'
import { Cloud, CloudOff, Save, Loader2, Check, AlertCircle } from 'lucide-react'

export function SaveIndicator() {
  const { saveStatus, saveMessage, dbStatus, saveData, portfolio } = useStore()

  const getStatusStyle = () => {
    switch (saveStatus) {
      case 'saving':
        return 'bg-blue-50 text-blue-700 border-blue-200'
      case 'saved':
        return 'bg-green-50 text-green-700 border-green-200'
      case 'error':
        return 'bg-red-50 text-red-700 border-red-200'
      default:
        return 'bg-stone-50 text-stone-600 border-stone-200'
    }
  }

  const getDbIcon = () => {
    switch (dbStatus) {
      case 'connected':
        return <Cloud className="w-4 h-4 text-green-500" />
      case 'disconnected':
        return <CloudOff className="w-4 h-4 text-red-500" />
      default:
        return <Cloud className="w-4 h-4 text-stone-400" />
    }
  }

  const isSaving = saveStatus === 'saving'

  return (
    <div className="flex items-center gap-2">
      {/* DB Status */}
      <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-white/50 border border-stone-200" title={
        dbStatus === 'connected' ? 'Banco de dados conectado' :
        dbStatus === 'disconnected' ? 'Banco de dados desconectado' :
        'Verificando conexão...'
      }>
        {getDbIcon()}
        <span className="text-xs text-stone-500 hidden sm:inline">
          {dbStatus === 'connected' ? 'Online' :
           dbStatus === 'disconnected' ? 'Offline' :
           '...'}
        </span>
      </div>

      {/* Save Button */}
      {portfolio.allocations.length > 0 && (
        <button
          onClick={saveData}
          disabled={isSaving}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
            isSaving
              ? 'bg-blue-100 text-blue-700 border-blue-300 cursor-wait'
              : 'bg-stone-800 text-white border-stone-800 hover:bg-stone-700'
          }`}
        >
          {isSaving ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : saveStatus === 'saved' ? (
            <Check className="w-3.5 h-3.5" />
          ) : saveStatus === 'error' ? (
            <AlertCircle className="w-3.5 h-3.5" />
          ) : (
            <Save className="w-3.5 h-3.5" />
          )}
          <span>{saveStatus === 'saving' ? 'Salvando...' : 'Salvar Carteira'}</span>
        </button>
      )}

      {/* Status Message */}
      {saveMessage && saveStatus !== 'idle' && saveStatus !== 'saving' && (
        <div className={`px-3 py-1.5 rounded-lg text-xs border ${getStatusStyle()}`}>
          {saveMessage}
        </div>
      )}
    </div>
  )
}
