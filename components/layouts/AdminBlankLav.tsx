import AdminBlankNav from "../AdminBlankNav";
import Footer from "../Footer";
import Nav from "../Nav";

export default function AdminBlankLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AdminBlankNav />
      <main className='mx-auto max-w-full mt-16'>
        {children}
      </main>
      <Footer />
    </>
  )
}
