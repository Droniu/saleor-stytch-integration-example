import {useStytchUser} from "@stytch/react";
import type {ReactElement} from "react";
import {BrowserRouter as Router, Routes, Route} from "react-router-dom";
import Login from "./components/Login";
import Profile from "./components/Profile";
import Authorize from "./components/Authorize";
import OidcCallback from "./components/OidcCallback";
import SaleorTest from "./components/SaleorTest";

const App = (): ReactElement => {
    const {user, fromCache} = useStytchUser();

    return (
        <Router>
            <main>
                <div className="container">
                    <Routes>
                        <Route path="/oauth/authorize" element={<Authorize/>}/>
                        <Route path="/oidc/callback" element={<OidcCallback/>}/>
                        <Route path="/saleor-test" element={<SaleorTest/>}/>
                        <Route path="/" element={user ? <Profile/> : <Login/>}/>
                    </Routes>
                </div>
            </main>
        </Router>
    );
};

export default App;
