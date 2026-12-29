export default function ZipLine({ progress }) {
  return (
    <div className="scene" aria-hidden="true">
      <div className="rope" />
      <span className="tower left">💻</span>
      <span className="folder" style={{ left: `${15 + progress * 0.65}%` }}>📁</span>
      <span className="tower right">📱</span>
    </div>
  );
}
