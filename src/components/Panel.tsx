const Panel = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="rounded-xl border-2 border-black  p-6 shadow-sm shadow-black/20">
      {children}
    </div>
  )
}

export default Panel
