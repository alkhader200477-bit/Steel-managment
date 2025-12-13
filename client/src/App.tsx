import { Switch, Route } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import { StoreProvider } from "@/context/store";

import Layout from "@/components/Layout";
import ProtectedRoute from "@/components/ProtectedRoute";

import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import CustomerStock from "@/pages/CustomerStock";
import MerchantStock from "@/pages/MerchantStock";
import Journal from "@/pages/Journal";
import Edit from "@/pages/Edit";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      
      <Route path="/">
        <ProtectedRoute component={Dashboard} />
      </Route>
      
      <Route path="/customer-stock">
        <ProtectedRoute component={CustomerStock} />
      </Route>
      
      <Route path="/merchant-stock">
        <ProtectedRoute component={MerchantStock} />
      </Route>
      
      <Route path="/journal">
        <ProtectedRoute component={Journal} />
      </Route>
      
      <Route path="/edit">
        <ProtectedRoute component={Edit} />
      </Route>
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <StoreProvider>
      <Layout>
        <Router />
        <Toaster />
      </Layout>
    </StoreProvider>
  );
}

export default App;
