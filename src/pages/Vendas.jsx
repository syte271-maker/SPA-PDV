import { useEffect, useState } from "react";
import { getAllSales, getSaleById, createSale } from "../services/sales.js";
import { getAllProducts } from "../services/products.js";

function money(value) {
    return Number(value ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

const paymentLabels = {
    credit_card: "Cartão de crédito",
    debit_card: "Cartão de débito",
    cash: "Dinheiro",
    pix: "Pix",
    wholesale: "Atacado",
    retail: "Varejo"
};

const emptyItem = { productId: "", quantity: 1, unitPrice: "" };

export default function Vendas() {
    // dados vindos da API
    const [sales, setSales] = useState([]);
    const [products, setProducts] = useState([]);

    // controle da tela
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    // campos do formulário
    const [items, setItems] = useState([{ ...emptyItem }]);
    const [paymentMethod, setPaymentMethod] = useState("pix");
    const [installments, setInstallments] = useState(1);
    const [category, setCategory] = useState("retail");

    // Busca vendas e produtos (produtos trazem o estoque atualizado)
    async function findAll() {
        try {
            setError("");

            const salesResponse = await getAllSales();
            if(!salesResponse.data) {
                setSales([]);
                console.log(`Nenhuma venda encontrada. Resposta da API: ${JSON.stringify(salesResponse.data)}`);
            } else {
                setSales(salesResponse.data);
            }

            const productsResponse = await getAllProducts();
            if(!productsResponse.data) {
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
        setItems((prev) => {
            return prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
        });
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

            const body = {
                items: items.map((i) => ({
                    productId: i.productId,
                    quantity: Number(i.quantity),
                    unitPrice: Number(i.unitPrice),
                })),
                paymentMethod,
                installments: Number(installments),
                category,
            }

            await createSale(body)

            // limpa o formulário, fecha e recarrega a lista
            setItems([{ ...emptyItem }]);
            setPaymentMethod("pix");
            setInstallments(1);
            setCategory("");
            await findAll();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    // async function handleCancel(id) {
    //     if (!window.confirm("Cancelar esta venda? O estoque será devolvido.")) return;

    //     try {
    //         setError("");
    //         await api.patch(`/sales/${id}/cancel`);
    //         await findAll();
    //     } catch (err) {
    //         setError(err.message);
    //     }
    // }

    const total = items.reduce((acc, i) => acc + Number(i.quantity || 0) * Number(i.unitPrice || 0), 0);

    console.log(sales)

    return (
        <section>
            <div className="page-header">
                <h1>Vendas</h1>
            </div>

            {error && <p className="error">{error}</p>}

            {(
                <form className="form" onSubmit={handleSubmit}>
                    <h2>Nova venda</h2>

                    {items.map((item, index) => (
                        <div className="item-row" key={index}>
                            <select
                                required
                                value={item.productId}
                                onChange={(e) => {
                                    const id = e.target.value;
                                    const prod = products.find((p) => p._id === id);
                                    updateItem(index, "productId", e.target.value);
                                    updateItem(index, "unitPrice", prod ? prod.price : "");
                                }}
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
                            Categoria
                            <select required value={category} onChange={(e) => setCategory(e.target.value)}>
                                <option value="retail">Varejo</option>
                                <option value="wholesale">Atacado</option>
                            </select>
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

                    <p>
                        Total: <strong>{money(total)}</strong>
                    </p>

                    <button className="btn primary" disabled={saving}>
                        {saving ? "Salvando..." : "Registrar venda"}
                    </button>
                </form>
            )}

            <h2 className="section-title">Registro de vendas</h2>

            {loading && <p>Carregando... (se o servidor estava parado, pode levar cerca de um minuto)</p>}

            {!loading && (
                <div className="table-wrap">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Data</th>
                                <th>Categoria</th>
                                <th>Itens</th>
                                <th>Pagamento</th>
                                <th>Parcelas</th>
                                <th>Total</th>
                                {/* <th>Status</th> */}
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {sales.length === 0 && (
                                <tr>
                                    <td colSpan="8">Nenhuma venda registrada.</td>
                                </tr>
                            )}
                            {sales.length > 0 && sales.map((sale) => (
                                <tr key={sale._id}>
                                    <td>{new Date(sale.createdAt).toLocaleDateString("pt-BR")}</td>
                                    <td>{paymentLabels[sale.category] ?? sale.category}</td>
                                    <td>{sale.items?.length ?? 0}</td>
                                    <td>{paymentLabels[sale.paymentMethod] ?? sale.paymentMethod}</td>
                                    <td>
                                        {sale.installments}x de {money(sale.installmentsValue)}
                                    </td>
                                    <td>{money(sale.total)}</td>
                                    {/* <td>
                                        <span className={`badge ${sale.status === "canceled" ? "canceled" : "valid"}`}>
                                            {sale.status === "canceled" ? "Cancelada" : "Válida"}
                                        </span>
                                    </td> */}
                                    {/* <td>
                                        {sale.status !== "canceled" && (
                                            <button className="btn danger" onClick={() => handleCancel(sale._id)}>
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
    return (
        <section>
            <div className="page-header">
                <h1>Vendas</h1>
                <button className="btn primary" onClick={() => setShowForm(!showForm)}>
                    {showForm ? "Fechar" : "Nova venda"}
                </button>
            </div>

            {error && <p className="error">{error}</p>}



            {loading && <p>Carregando... (se o servidor estava parado, pode levar cerca de um minuto)</p>}

            {!loading && (
                <div className="table-wrap">

                </div>
            )}
        </section>
    );
}