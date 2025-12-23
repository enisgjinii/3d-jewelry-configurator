import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const Home = () => {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground">
            <h1 className="text-4xl font-bold mb-8">Welcome to Kompsos</h1>
            <p className="text-xl mb-8 text-center max-w-md">
                Explore our 3D Jewelry Configurator to customize your own unique pieces.
            </p>
            <Link to="/models">
                <Button size="lg">Configure Model</Button>
            </Link>
        </div>
    );
};

export default Home;
