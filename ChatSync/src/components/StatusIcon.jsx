export const MessageStatusIcon = ({ status }) => {
  switch (status) {
    case "PENDING" :
      return <span className = "status-icon" title="Pending">🕒</span>;
    case "SENT":
      // single gray check
      return <span className = "status-icon" style={{ color: "#6b7280" }}>✓</span>;
    case "DELIVERED":
      // double gray check
      return <span className = "status-icon" style={{ color: "#6b7280" }}>✓✓</span>;
    case "READ":
      // double blue check
      return <span className = "status-icon" style={{ color: "blue" }}>✓✓</span>;
    default:
      return null;
  }
};
