const steps = ["Placed", "Confirmed", "Packed", "Shipped", "Out for Delivery", "Delivered"];

export default function OrderStatus({ status }) {
  const cancelled = status === "Cancelled";
  const current = steps.indexOf(status);

  return (
    <div className="timeline">
      {steps.map((step, index) => (
        <div className={`timeline-step ${!cancelled && index <= current ? "done" : ""}`} key={step}>
          <span>{!cancelled && index <= current ? "✓" : index + 1}</span>
          <small>{step}</small>
        </div>
      ))}
      {cancelled && <div className="cancelled">✕ Order Cancelled</div>}
    </div>
  );
}
