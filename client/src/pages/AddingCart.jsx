import { Link } from 'react-router-dom';

function AddingCart({ cart, onUpdateQuantity, onRemove }) {
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (cart.length === 0) {
    return (
      <div className="text-center py-5">
        <h2>Your cart is empty</h2>
        <p className="text-muted">Browse products and add something you like.</p>
        <Link to="/home" className="btn btn-primary">
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">Your Cart</h2>
        <Link to="/home" className="btn btn-outline-secondary">
          Continue shopping
        </Link>
      </div>

      <div className="list-group mb-4">
        {cart.map((item) => (
          <div
            className="list-group-item d-flex flex-column flex-md-row align-items-md-center gap-3"
            key={item.id}
          >
            <img
              src={item.image}
              alt={item.title}
              style={{ width: '80px', height: '80px', objectFit: 'contain' }}
            />
            <div className="flex-grow-1">
              <h5 className="mb-1">{item.title}</h5>
              <p className="mb-0 text-muted">${item.price.toFixed(2)} each</p>
            </div>
            <div className="d-flex align-items-center gap-2">
              <button
                type="button"
                className="btn btn-outline-secondary"
                aria-label={`Decrease quantity of ${item.title}`}
                onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
              >
                -
              </button>
              <span aria-live="polite">{item.quantity}</span>
              <button
                type="button"
                className="btn btn-outline-secondary"
                aria-label={`Increase quantity of ${item.title}`}
                onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
              >
                +
              </button>
            </div>
            <strong className="text-nowrap">
              ${(item.price * item.quantity).toFixed(2)}
            </strong>
            <button
              type="button"
              className="btn btn-outline-danger"
              onClick={() => onRemove(item.id)}
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      <div className="text-end">
        <h4>Total: ${total.toFixed(2)}</h4>
      </div>
    </div>
  );
}

export default AddingCart;