const Panel = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg shadow-slate-900/50">
      {children}
    </div>
  )
}

export default Panel
