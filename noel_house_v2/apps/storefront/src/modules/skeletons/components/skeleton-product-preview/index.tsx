const SkeletonProductPreview = () => {
  return (
    <div className="product-card animate-pulse">
      <div className="aspect-[9/16] w-full bg-[#E7DCC6]" />
      <div className="flex justify-between gap-3 px-4 py-3.5">
        <div className="h-5 w-2/5 rounded bg-[#E7DCC6]" />
        <div className="h-5 w-1/5 rounded bg-[#E7DCC6]" />
      </div>
    </div>
  )
}

export default SkeletonProductPreview
