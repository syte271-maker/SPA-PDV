import { useEffect, useState } from "react";

import { getAllStockMovements, createLossMovement, createAdjustmentMovement } from "../services/stock.js";
import { createProduct, getAllProducts, getAllCategories, createCategory } from "../services/products.js";

const reasonLabels = {
    compra: "Compra",
    venda: "Venda",
    cancelamento_compra: "Cancelamento de compra",
    cancelamento_venda: "Cancelamento de venda",
    perda: "Perda",
    ajuste: "Ajuste",
};

const emptyItem = { productId: "", quantity: "" };

export default function Estoque() {
    // dados vindos da API
    const [movements, setMovements] = useState([]);
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);

    // Criação de nova categoria
    const [isCreatingCategory, setIsCreatingCategory] = useState(false);
    const [newCategoryName, setNewCategoryName] = useState("");

    // controle da tela
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [mode, setMode] = useState(""); // "", "loss" ou "adjustment"
    const [saving, setSaving] = useState(false);

    // campos do formulário
    const [items, setItems] = useState([{ ...emptyItem }]);
    const [note, setNote] = useState("");

    const [newProductName, setNewProductName] = useState("");
    const [newProductPrice, setNewProductPrice] = useState(0)
    const [newProductDescription, setnewProductDescription] = useState("")
    const [newProductCategory, setNewProductCategory] = useState("");

    // Busca movimentações e produtos
    async function findAll() {
        try {
            setError("");

            const movementsResponse = await getAllStockMovements();
            if (!movementsResponse.data) {
                setMovements([]);
                console.log(`Nenhuma movimentação encontrada. Resposta da API: ${JSON.stringify(movementsResponse.data)}`);
            } else {
                setMovements(movementsResponse.data);
            }

            const productsResponse = await getAllProducts();
            if (!productsResponse.data) {
                setProducts([]);
                console.log(`Nenhum produto encontrado. Resposta da API: ${JSON.stringify(productsResponse.data)}`);
            } else {
                setProducts(productsResponse.data);
            }

            const categoriesResponse = await getAllCategories();
            if (!categoriesResponse.data) {
                setCategories([]);
                console.log(`Nenhuma categoria encontrada. Resposta da API: ${JSON.stringify(categoriesResponse.data)}`);
            } else {
                setCategories(categoriesResponse.data);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    //Cria nova categoria
    async function handleCreateCategory() {
        if (!newCategoryName.trim()) return;

        try {
            const newCategoryResponse = await createCategory({ name: newCategoryName });

            const createdCategory = newCategoryResponse.data;
            if (!createdCategory) {
                throw new Error("Não foi possível criar a categoria. Verifique se ela já existe.");
            }
            setCategories([...categories, createdCategory]);
            setNewCategoryName("");
            setIsCreatingCategory(false);

        } catch (err) {
            console.error(err);
            alert("Não foi possível criar a categoria. Verifique se ela já existe.");
        }
    }

    // Roda uma vez, quando a tela abre
    useEffect(() => {
        findAll();
    }, []);

    // Nome do produto: usa o que veio populado ou procura na lista de produtos
    function productName(productId) {
        if (productId && typeof productId === "object") return productId.name;
        const product = products.find((p) => p._id === productId);
        return product ? product.name : "Produto";
    }

    function openForm(newMode) {
        // clicar no mesmo botão de novo fecha o formulário
        setMode(mode === newMode ? "" : newMode);
        setItems([{ ...emptyItem }]);
        setNote("");
        setNewProductName("");
        setNewProductPrice(0)
        setnewProductDescription("")
        setNewProductCategory("");
        setError("");
    }

    function openForm(newMode) {
        // clicar no mesmo botão de novo fecha o formulário
        setMode(mode === newMode ? "" : newMode);
        setItems([{ ...emptyItem }]);
        setNote("");
        setError("");
    }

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

            if (mode === "product") {
                await createProduct({
                    name: newProductName,
                    price: newProductPrice,
                    description: newProductDescription,
                    category: newProductCategory

                });
            } else {
                const body = {
                    items: items.map((i) => ({
                        productId: i.productId,
                        quantity: Number(i.quantity),
                    })),
                    note,
                };

                if (mode === "loss") {
                    await createLossMovement(body);
                } else {
                    await createAdjustmentMovement(body);
                }
            }

            setMode("");
            setItems([{ ...emptyItem }]);
            setNote("");
            setNewProductName("");
            setNewProductPrice(0)
            setnewProductDescription("")
            setNewProductCategory("");
            await findAll();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    return (
        <section>
            <div className="page-header">
                <h1>Estoque</h1>
                <div className="actions">
                    <button className="btn" onClick={() => openForm("product")}>
                        {mode === "product" ? "Fechar" : "Novo produto"}
                    </button>
                    <button className="btn danger" onClick={() => openForm("loss")}>
                        {mode === "loss" ? "Fechar" : "Registrar perda"}
                    </button>
                    <button className="btn primary" onClick={() => openForm("adjustment")}>
                        {mode === "adjustment" ? "Fechar" : "Registrar ajuste"}
                    </button>
                </div>
            </div>

            {error && <p className="error">{error}</p>}

            {mode === "product" && (
                <form className="form" onSubmit={handleSubmit}>
                    <h2>Novo produto</h2>

                    <div className="form-grid">
                        <label>
                            Nome
                            <input required value={newProductName} onChange={(e) => setNewProductName(e.target.value)} />
                        </label>
                        <label>
                            Preço de venda
                            <input
                                type="number"
                                min="0"
                                step="1"
                                required
                                value={newProductPrice}
                                onChange={(e) => setNewProductPrice(e.target.value)}
                            />
                        </label>
                        <label>
                            Categoria
                            {!isCreatingCategory ? (
                                <select
                                    required
                                    value={newProductCategory || ""}
                                    onChange={(e) => {
                                        const selectedValue = e.target.value;
                                        if (selectedValue === "new_category") {
                                            setIsCreatingCategory(true);
                                            setNewProductCategory("");
                                        } else {
                                            setNewProductCategory(selectedValue);
                                        }
                                    }}
                                    className={newProductCategory === "" ? "placeholder-ativo" : ""}
                                >
                                    <option value="" >
                                        Selecione uma categoria...
                                    </option>
                                    {categories.map((cat) => (
                                        <option key={cat._id} value={cat._id} className="">
                                            {cat.name}
                                        </option>
                                    ))}
                                    <option value="new_category" >
                                        + Nova categoria...
                                    </option>
                                </select>
                            ) : (
                                <div className="new-category-container">
                                    <input
                                        type="text"
                                        placeholder="Nome da categoria"
                                        value={newCategoryName}
                                        onChange={(e) => setNewCategoryName(e.target.value)}
                                        autoFocus
                                    />
                                    <button
                                        type="button"
                                        onClick={handleCreateCategory}
                                    >
                                        Salvar
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsCreatingCategory(false);
                                            setNewCategoryName("");
                                        }}
                                    >
                                        Cancelar
                                    </button>
                                </div>
                            )}
                        </label>

                        <label>
                            Descrição
                            <input placeholder="Opcional" value={newProductDescription} onChange={(e) => setnewProductDescription(e.target.value)}
                            />
                        </label>

                    </div>

                    <button className="btn primary" disabled={saving}>
                        {saving ? "Salvando..." : "Cadastrar produto"}
                    </button>
                </form>
            )}

            {
                (mode === "loss" || mode === "adjustment") && (
                    <form className="form" onSubmit={handleSubmit}>
                        <h2>{mode === "loss" ? "Registrar perda" : ""}</h2>
                        <p className="hint">
                            {mode === "loss"
                                ? "Informe a quantidade perdida (número positivo). O estoque será reduzido."
                                : "Use número positivo para somar ao estoque e negativo para tirar. Exemplo: 5 soma 5, -3 tira 3."}
                        </p>

                        {items.map((item, index) => (
                            <div className="item-row stock-row" key={index}>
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
                                    step="1"
                                    min={mode === "loss" ? "1" : undefined}
                                    required
                                    placeholder={mode === "loss" ? "Qtd. perdida" : "Ajuste (+ ou -)"}
                                    value={item.quantity}
                                    onChange={(e) => updateItem(index, "quantity", e.target.value)}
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

                        <label>
                            Observação
                            <input
                                value={note}
                                placeholder="Ex.: produto vencido, contagem do inventário..."
                                onChange={(e) => setNote(e.target.value)}
                            />
                        </label>

                        <button className="btn primary" disabled={saving}>
                            {saving ? "Salvando..." : "Confirmar"}
                        </button>
                    </form>
                )
            }

            {loading && <p>Carregando... (se o servidor estava parado, pode levar cerca de um minuto)</p>}

            {
                !loading && (
                    <>
                        <h2 className="section-title">Estoque atual</h2>
                        <div className="table-wrap">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Produto</th>
                                        <th>Estoque</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {products.length === 0 && (
                                        <tr>
                                            <td colSpan="2">Nenhum produto cadastrado.</td>
                                        </tr>
                                    )}
                                    {products.map((p) => (
                                        <tr key={p._id}>
                                            <td>{p.name}</td>
                                            <td>{p.stock}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <h2 className="section-title">Movimentações</h2>
                        <div className="table-wrap">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Data</th>
                                        <th>Motivo</th>
                                        <th>Itens</th>
                                        <th>Observação</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {movements.length === 0 && (
                                        <tr>
                                            <td colSpan="4">Nenhuma movimentação registrada.</td>
                                        </tr>
                                    )}
                                    {movements.map((movement) => (
                                        <tr key={movement._id}>
                                            <td>{new Date(movement.createdAt).toLocaleString("pt-BR")}</td>
                                            <td>{reasonLabels[movement.reason] ?? movement.reason}</td>
                                            <td>
                                                {movement.items?.map((item, index) => (
                                                    <div key={index}>
                                                        {productName(item.productId)}:{" "}
                                                        <strong className={item.quantity > 0 ? "positive" : "negative"}>
                                                            {item.quantity > 0 ? `+${item.quantity}` : item.quantity}
                                                        </strong>
                                                    </div>
                                                ))}
                                            </td>
                                            <td>{movement.note || "-"}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )
            }
        </section >
    );
}