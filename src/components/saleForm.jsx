import { useEffect, useState } from "react";
import { createSale } from "../services/sales";
import { getAllProducts } from "../services/products";
import { money } from "../utils/money";

const emptyItem = { productId: "", quantity: 1, unitPrice: "" };

export default function SaleForm({ onDone }) {
    const [products, setProducts] = useState([]);
    const [items, setItems] = useState([{ ...emptyItem }]);
    const [paymentMethod, setPaymentMethod] = useState("pix");
    const [installments, setInstallments] = useState(1);
    const [category, setCategory] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    async function findAllProducts() {
        try {
            const productsResponse = await getAllProducts();
            setProducts(productsResponse);
        } catch (err) {
            setError(err.message);
        }
    }

    useEffect(() => {
        findAllProducts();
    }, []);

    console.log(products)

    function updateItem(index, field, value) {
        setItems((prev) => prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)));
    }

    function addItem() {
        setItems((prev) => [...prev, { ...emptyItem }]);
    }

    function removeItem(index) {
        setItems((prev) => prev.filter((_, i) => i !== index));
    }

    const total = items.reduce((acc, i) => acc + Number(i.quantity || 0) * Number(i.unitPrice || 0), 0);

    async function handleSubmit(e) {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");

            await createSale({
                items: items.map((i) => ({
                    productId: i.productId,
                    quantity: Number(i.quantity),
                    unitPrice: Number(i.unitPrice),
                })),
                paymentMethod,
                installments: Number(installments),
                category,
            });

            onDone();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    return (
        <form className="form" onSubmit={handleSubmit}>
            <h2>Nova venda</h2>

            <div className="items">
                {items.map((item, index) => {
                    const product = products.find((p) => p._id === item.productId);
                    return (
                        <div className="item-row" key={index}>
                            <select
                                required
                                value={item.productId}
                                onChange={(e) => updateItem(index, "productId", e.target.value)}
                            >
                                <option value="">Produto...</option>
                                {products.map((p) => (
                                    <option key={p._id} value={p._id}>
                                        {p.name} (estoque: {p.stock})
                                    </option>
                                ))}
                            </select>

                            <input
                                type="number"
                                min="1"
                                step="1"
                                required
                                placeholder="Qtd."
                                value={item.quantity}
                                max={product?.stock}
                                onChange={(e) => updateItem(index, "quantity", e.target.value)}
                            />

                            <input
                                type="number"
                                min="0.01"
                                step="0.01"
                                required
                                placeholder="Preço unit."
                                value={item.unitPrice}
                                onChange={(e) => updateItem(index, "unitPrice", e.target.value)}
                            />

                            <button
                                type="button"
                                className="btn danger"
                                disabled={items.length === 1}
                                onClick={() => removeItem(index)}
                            >
                                Remover
                            </button>
                        </div>
                    );
                })}
            </div>

            <button type="button" className="btn" onClick={addItem}>+ Adicionar item</button>

            <div className="form-grid">
                <label>
                    Categoria
                    <input required value={category} onChange={(e) => setCategory(e.target.value)} />
                </label>

                <label>
                    Pagamento
                    <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                        <option value="pix">Pix</option>
                        <option value="cash">Dinheiro</option>
                        <option value="debit_card">Cartão de débito</option>
                        <option value="credit_card">Cartão de crédito</option>
                    </select>
                </label>

                <label>
                    Parcelas
                    <input
                        type="number"
                        min="1"
                        step="1"
                        value={installments}
                        onChange={(e) => setInstallments(e.target.value)}
                    />
                </label>
            </div>

            <p className="total">
                Total: <strong>{money(total)}</strong>
                {Number(installments) > 1 && <> ({installments}x de {money(total / Number(installments))})</>}
            </p>

            {error && <p className="error">{error}</p>}

            <button className="btn primary" disabled={saving}>
                {saving ? "Salvando..." : "Registrar venda"}
            </button>
        </form>
    );
}