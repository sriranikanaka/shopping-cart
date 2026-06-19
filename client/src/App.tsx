import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Router, Route, Switch } from "wouter";
import { Toaster } from "./components/ui/Toaster";
import { AuthProvider } from "./lib/auth";
import { ThemeProvider } from "./lib/theme";
import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
import ChatBot from "./components/ChatBot";

// Pages
import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import OrderConfirm from "./pages/OrderConfirm";
import Account from "./pages/Account";
import Login from "./pages/Login";
import Register from "./pages/Register";
import RetailerLogin from "./pages/retailer/Login";
import RetailerRegister from "./pages/retailer/Register";
import RetailerDashboard from "./pages/retailer/Dashboard";
import AdminLogin from "./pages/admin/Login";
import AdminDashboard from "./pages/admin/Dashboard";

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1, staleTime: 30_000 } } });

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <Router>
            <Switch>
              {/* Admin routes — no header/footer */}
              <Route path="/admin/login" component={AdminLogin} />
              <Route path="/admin" component={AdminDashboard} />
              <Route path="/admin/:rest*" component={AdminDashboard} />

              {/* Retailer routes */}
              <Route path="/retailer/login" component={RetailerLogin} />
              <Route path="/retailer/register" component={RetailerRegister} />
              <Route path="/retailer/dashboard" component={RetailerDashboard} />
              <Route path="/retailer/dashboard/:rest*" component={RetailerDashboard} />

              {/* Customer routes */}
              <Route>
                <div className="flex flex-col min-h-screen">
                  <Header />
                  <main className="flex-1">
                    <Switch>
                      <Route path="/" component={Home} />
                      <Route path="/products" component={Products} />
                      <Route path="/products/:id" component={ProductDetail} />
                      <Route path="/cart" component={Cart} />
                      <Route path="/checkout" component={Checkout} />
                      <Route path="/order-confirm/:id" component={OrderConfirm} />
                      <Route path="/account" component={Account} />
                      <Route path="/account/:tab" component={Account} />
                      <Route path="/login" component={Login} />
                      <Route path="/register" component={Register} />
                      <Route>
                        <div className="flex items-center justify-center min-h-[60vh]">
                          <div className="text-center">
                            <h1 className="text-6xl font-bold text-violet-600">404</h1>
                            <p className="text-xl text-slate-500 mt-2">Page not found</p>
                            <a href="/" className="btn-primary mt-4 inline-block">Go Home</a>
                          </div>
                        </div>
                      </Route>
                    </Switch>
                  </main>
                  <Footer />
                  <ChatBot />
                </div>
              </Route>
            </Switch>
          </Router>
          <Toaster />
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
