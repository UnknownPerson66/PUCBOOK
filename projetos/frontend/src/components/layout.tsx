import Header from "./shared/header"

interface LayoutProps {
    children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            
            <main className="flex-1 pt-[70px] bg-[#f8f9fa]">
                <div className="h-full overflow-hidden">
                    {children}
                </div>
            </main>
        </div>
    )
}

export default Layout;