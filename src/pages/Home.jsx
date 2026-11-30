export default function Home({ onNavigate }) {
    return (
        <section>
            <h1>Bem-vindo</h1>
            <p>Escolha uma área para começar.</p>

            <div className="cards">
                <button className="card" onClick={() => onNavigate("vendas")}>
                    <h2>Vendas</h2>
                    <p>Registrar e consultar vendas.</p>
                </button>

                <button className="card" onClick={() => onNavigate("compras")}>
                    <h2>Compras</h2>
                    <p>Registrar compras de fornecedores.</p>
                </button>

                <button className="card" onClick={() => onNavigate("estoque")}>
                    <h2>Estoque</h2>
                    <p>Movimentações, perdas e ajustes.</p>
                </button>
            </div>
        </section>
    );
}