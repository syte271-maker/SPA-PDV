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

                <div className="card disabled">
                    <h2>Compras</h2>
                    <p>Em breve.</p>
                </div>

                <div className="card disabled">
                    <h2>Estoque</h2>
                    <p>Em breve.</p>
                </div>
            </div>
        </section>
    );
}