/**
 * Fabricas compartidas para crear elementos DOM y botones de forma consistente.
 */
/** Crea un elemento DOM y añade clase y texto de forma segura. */
export function createElement(tag, className = '', text = '') {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = text;
  return element;
}

/** Construye un botón reutilizable y aplica correctamente sus atributos. */
export function createButton(label, className, attributes = {}) {
  const button = createElement('button', className, label);
  button.type = 'button';
  Object.entries(attributes).forEach(([name, value]) => {
    if (name === 'disabled') {
      button.disabled = value === true || value === 'true';
    } else if (value !== undefined && value !== null) {
      button.setAttribute(name, String(value));
    }
  });
  return button;
}
