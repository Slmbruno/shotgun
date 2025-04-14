const Button = ({ children, className }: { children: React.ReactNode; className?: string }) => {
  return (
    <button
      className={`flex items-center gap-2 rounded-full bg-[#222223] px-7 py-4 font-medium ${className}`}
    >
      {children}
    </button>
  )
}

export default Button
