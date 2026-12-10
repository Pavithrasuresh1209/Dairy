import Header from './Header'
import Footer from './Footer'

export default function PageLayout({ children, hideHeader = false, hideFooter = false }) {
  return (
    <div className="page-wrapper" style={{ display: 'flex', flexDirection: 'column' }}>
      {!hideHeader && <Header />}
      <main style={{ flex: 1 }}>{children}</main>
      {!hideFooter && <Footer />}
    </div>
  )
}
