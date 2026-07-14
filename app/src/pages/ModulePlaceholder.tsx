export function ModulePlaceholder({ lesson, title, description }: { lesson: string; title: string; description: string }) {
  return <section className="section-pad placeholder-page"><span className="section-kicker">{lesson}</span><h1>{title}</h1><p>{description}</p><div className="notice">Module đã có route và data boundary, nhưng chức năng sẽ được mở sau khi nạp rubric thật của bài tương ứng.</div></section>;
}
