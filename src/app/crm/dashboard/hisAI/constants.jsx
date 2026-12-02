export const DateCell = ({ value }) => {
  if (!value || value === "—") return <span>—</span>;

  const [date, ...timeParts] = String(value).trim().split(/\s+/);
  const time = timeParts.join(" ");
  return (
    <span className="leading-5 text-black-500">
      <span className="block">{date}</span>
      {time && <span className="block">{time}</span>}
    </span>
  );
};
