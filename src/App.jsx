import { useState } from "react";
import Home from "./pages/Home.jsx";
import Vendas from "./pages/Vendas.jsx";

export default function App() {
    const [page, setPage] = useState("home");

    return (
        <div>
            <header className="header">
                <strong>Meu Sistema</strong>
                <nav className="nav">
                    <button className={page === "home" ? "active" : ""} onClick={() => setPage("home")}>
                        Início
                    </button>
                    <button className={page === "vendas" ? "active" : ""} onClick={() => setPage("vendas")}>
                        Vendas
                    </button>
                </nav>
            </header>

            <main className="content">
                {page === "home" && <Home onNavigate={setPage} />}
                {page === "vendas" && <Vendas />}
            </main>
        </div>
    );
}