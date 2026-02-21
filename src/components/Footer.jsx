export default function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer style={{
            backgroundColor: 'var(--primary)',
            color: 'rgba(255,255,255,0.8)',
            padding: '2rem 0',
            marginTop: 'auto'
        }}>
            <div className="container flex-col items-center" style={{ display: 'flex', gap: '0.5rem', textAlign: 'center' }}>
                <p className="text-sm">
                    &copy; {currentYear} UniRuta-UIDE. Todos los derechos reservados.
                </p>
                <p className="text-sm mt-1 flex items-center gap-1 justify-center">
                    Desarrollado por
                    <a
                        href="https://github.com/mat1520"
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ fontWeight: '600', color: 'var(--secondary)' }}
                    >
                        mat1520
                    </a>
                </p>
            </div>
        </footer>
    );
}
