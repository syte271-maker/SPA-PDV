import { useEffect, useState } from "react";
import { getAllPurchases, getPurchaseById, createPurchase } from "../services/purchases.js";
import { getAllProducts } from "../services/products.js";

function money(value) {
    return Number(value ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

const paymentLabels = {
    credit_card: "Cartão de crédito",
    debit_card: "Cartão de débito",
    cash: "Dinheiro",
    pix: "Pix",
};

const emptyItem = { productId: "", quantity: 1, unitPrice: "" };

export default function Compras() {
    // dados vindos da API
    const [purchases, setPurchases] = useState([]);
    const [products, setProducts] = useState([]);

    // controle da tela
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    // campos do formulário
    const [supplier, setSupplier] = useState("");
    const [items, setItems] = useState([{ ...emptyItem }]);
    const [paymentMethod, setPaymentMethod] = useState("pix");
    const [installments, setInstallments] = useState(1);

    // Busca compras e produtos
    async function findAll() {
        try {
            setError("");

            const purchasesResponse = await getAllPurchases();
            if (!purchasesResponse.data) {
                setPurchases([]);
                console.log(`Nenhuma compra encontrada. Resposta da API: ${JSON.stringify(purchasesResponse.data)}`);
            } else {
                setPurchases(purchasesResponse.data);
            }

            const productsResponse = await getAllProducts();
            if (!productsResponse.data) {
                setProducts([]);
                console.log(`Nenhum produto encontrado. Resposta da API: ${JSON.stringify(productsResponse.data)}`);
            } else {
                setProducts(productsResponse.data);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    // Roda uma vez, quando a tela abre
    useEffect(() => {
        findAll();
    }, []);

    function updateItem(index, field, value) {
        setItems(items.map((item, i) => (i === index ? { ...item, [field]: value } : item)));
    }

    function addItem() {
        setItems([...items, { ...emptyItem }]);
    }

    function removeItem(index) {
        setItems(items.filter((_, i) => i !== index));
    }

    async function handleSubmit(e) {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");

            await createPurchase({
                supplier,
                items: items.map((i) => ({
                    productId: i.productId,
                    quantity: Number(i.quantity),
                    unitPrice: Number(i.unitPrice),
                })),
                paymentMethod,
                installments: Number(installments),
            });

            // limpa o formulário, fecha e recarrega a lista
            setSupplier("");
            setItems([{ ...emptyItem }]);
            setPaymentMethod("pix");
            setInstallments(1);
            await findAll();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    async function handleCancel(id) {
        if (!window.confirm("Cancelar esta compra? O estoque será reduzido.")) return;

        try {
            setError("");
            await cancelPurchase(id);
            await findAll();
        } catch (err) {
            setError(err.message);
        }
    }

    const total = items.reduce((acc, i) => acc + Number(i.quantity || 0) * Number(i.unitPrice || 0), 0);

    return (
        <section>
            <div className="page-header">
                <h1>Compras</h1>
            </div>

            {error && <p className="error">{error}</p>}

            <form className="form" onSubmit={handleSubmit}>
                <h2>Nova compra</h2>

                <label>
                    Fornecedor
                    <input required value={supplier} onChange={(e) => setSupplier(e.target.value)} />
                </label>

                {items.map((item, index) => (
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
                ))}

                <button type="button" className="btn" onClick={addItem}>
                    + Adicionar item
                </button>

                <div className="form-grid">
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

                <p>
                    Total: <strong>{money(total)}</strong>
                </p>

                <button className="btn primary" disabled={saving}>
                    {saving ? "Salvando..." : "Registrar compra"}
                </button>
            </form>

            {loading && <p>Carregando... (se o servidor estava parado, pode levar cerca de um minuto)</p>}

            {!loading && (
                <div className="table-wrap">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Data</th>
                                <th>Fornecedor</th>
                                <th>Itens</th>
                                <th>Pagamento</th>
                                <th>Parcelas</th>
                                <th>Total</th>
                                {/* <th>Status</th> */}
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {purchases.length === 0 && (
                                <tr>
                                    <td colSpan="8">Nenhuma compra registrada.</td>
                                </tr>
                            )}
                            {purchases.map((purchase) => (
                                <tr key={purchase._id}>
                                    <td>{new Date(purchase.createdAt).toLocaleDateString("pt-BR")}</td>
                                    <td>{purchase.supplier}</td>
                                    <td>{purchase.items?.length ?? 0}</td>
                                    <td>{paymentLabels[purchase.paymentMethod] ?? purchase.paymentMethod}</td>
                                    <td>
                                        {purchase.installments}x de {money(purchase.installmentsValue)}
                                    </td>
                                    <td>{money(purchase.total)}</td>
                                    {/* <td>
                                        <span className={`badge ${purchase.status === "canceled" ? "canceled" : "valid"}`}>
                                            {purchase.status === "canceled" ? "Cancelada" : "Válida"}
                                        </span>
                                    </td> */}
                                    {/* <td>
                                        {purchase.status !== "canceled" && (
                                            <button className="btn danger" onClick={() => handleCancel(purchase._id)}>
                                                Cancelar
                                            </button>
                                        )}
                                    </td> */}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}