export function UploadDropzone({ onFiles }) {
  function handleChange(e) {
    const files = Array.from(e.target.files || []);
    onFiles?.(files);
  }

  return (
    <label className="inline-flex items-center gap-2 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm font-medium shadow-sm hover:bg-zinc-50 cursor-pointer">
      <input
        type="file"
        className="hidden"
        multiple
        accept=".pdf,.csv,.txt"
        onChange={handleChange}
      />
      Upload Statements
    </label>
  );
}

