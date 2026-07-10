 {/* 
      // ye kar sakte ho !!! to show the side bar !!! on basis of role to differ user 

      // layout.tsx
const user = await getCurrentUser();

return (
  <div>
    <Header />
    <aside>
     
      <Link href="/dashboard">Home</Link>
      <Link href="/dashboard/leads">Leads</Link>

     
      {user.role === "org_manager" && (
        <>
          <Link href="/dashboard/companies">Companies</Link>
          <Link href="/dashboard/calls/live">Live Calls</Link>
        </>
      )}

   
      {user.role === "company_manager" && (
        <>
          <Link href="/dashboard/employees">Employees</Link>
        </>
      )}
    </aside>
    <main>{children}</main>
  </div>
);*/}  /// kaam done hai booss 