import { useState, useEffect } from 'react';
import { reportAPI, bookingAPI, carAPI, categoryAPI, cityAPI, couponAPI, showroomAPI, maintenanceAPI, returnAPI } from '../api';
import API from '../api';
import toast from 'react-hot-toast';
import { FiDollarSign, FiTruck, FiUsers, FiBarChart2, FiPlus, FiEdit, FiTrash2, FiCheckCircle, FiMapPin, FiGrid, FiList, FiTag, FiCamera, FiTool } from 'react-icons/fi';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState({ revenue: {}, bookings: {}, cars: {} });
  const [allBookings, setAllBookings] = useState([]);
  const [allCars, setAllCars] = useState([]);
  const [categories, setCategories] = useState([]);
  const [cities, setCities] = useState([]);
  const [showrooms, setShowrooms] = useState([]);
  const [users, setUsers] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);

  // Coupon Form
  const [showCouponForm, setShowCouponForm] = useState(false);
  const [couponForm, setCouponForm] = useState({ code: '', discountPercent: '', validFrom: '', validTo: '' });

  // Car Form
  const [showCarForm, setShowCarForm] = useState(false);
  const [carForm, setCarForm] = useState({ model:'', brand:'', year:2025, categoryId:'', cityId:'', showroomId:'', dailyPrice:'', weeklyPrice:'', status:'AVAILABLE', description:'', registrationNumber:'' });
  const [editingCarId, setEditingCarId] = useState(null);

  // City Form
  const [showCityForm, setShowCityForm] = useState(false);
  const [cityForm, setCityForm] = useState({ name:'', state:'', country:'India' });
  const [editingCityId, setEditingCityId] = useState(null);

  // Showroom Form
  const [showShowroomForm, setShowShowroomForm] = useState(false);
  const [showroomForm, setShowroomForm] = useState({ name:'', cityId:'', address:'' });
  const [editingShowroomId, setEditingShowroomId] = useState(null);

  // Maintenance Form
  const [showMaintenanceForm, setShowMaintenanceForm] = useState(false);
  const [maintenanceForm, setMaintenanceForm] = useState({ carId:'', serviceDate:'', description:'', cost:0, status:'SCHEDULED' });
  const [maintenanceList, setMaintenanceList] = useState([]);

  // Return Processing
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [returnForm, setReturnForm] = useState({ extraDays:0, extraKm:0, damageFee:0, lateFee:0 });
  const [processReturnBookingId, setProcessReturnBookingId] = useState(null);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [rev, book, car, bookList, carList, cats, cits, showList, userList, couponList, mainList] = await Promise.all([
        reportAPI.revenue().catch(()=>({data:{data:{}}})),
        reportAPI.bookings().catch(()=>({data:{data:{}}})),
        reportAPI.cars().catch(()=>({data:{data:{}}})),
        bookingAPI.getAllBookings().catch(()=>({data:{data:[]}})),
        carAPI.getAll({}).catch(()=>({data:{data:[]}})),
        categoryAPI.getAll().catch(()=>({data:{data:[]}})),
        cityAPI.getAll().catch(()=>({data:{data:[]}})),
        showroomAPI.getAll().catch(()=>({data:{data:[]}})),
        API.get('/admin/users').catch(()=>({data:{data:[]}})),
        couponAPI.getAll().catch(()=>({data:{data:[]}})),
        maintenanceAPI.getAll().catch(()=>({data:{data:[]}})),
      ]);
      setStats({ revenue: rev.data.data||{}, bookings: book.data.data||{}, cars: car.data.data||{} });
      setAllBookings(bookList.data.data||[]);
      setAllCars(carList.data.data||[]);
      setCategories(cats.data.data||[]);
      setCities(cits.data.data||[]);
      setShowrooms(showList.data.data||[]);
      setUsers(userList.data.data||userList.data||[]);
      setCoupons(couponList.data.data||[]);
      setMaintenanceList(mainList.data.data||[]);
    } catch(err) { console.error(err); }
    finally { setLoading(false); }
  };
  
  const handleProcessReturn = async (e) => {
    e.preventDefault();
    if (!processReturnBookingId) return;
    try {
      const toastId = toast.loading('Processing return...');
      await returnAPI.processReturn(processReturnBookingId, returnForm);
      toast.success('Return processed and invoice generated!', { id: toastId });
      setShowReturnModal(false);
      setProcessReturnBookingId(null);
      setReturnForm({ extraDays:0, extraKm:0, damageFee:0, lateFee:0 });
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to process return');
    }
  };

  const handleMaintenanceSubmit = async (e) => {
    e.preventDefault();
    try {
      await maintenanceAPI.create(maintenanceForm);
      toast.success('Maintenance log added!');
      setShowMaintenanceForm(false);
      setMaintenanceForm({ carId:'', serviceDate:'', description:'', cost:0, status:'SCHEDULED' });
      loadData();
    } catch (err) {
      toast.error('Failed to add maintenance log');
    }
  };

  // Coupon CRUD
  const handleCouponSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...couponForm, discountPercent: Number(couponForm.discountPercent) };
      await couponAPI.create(payload);
      toast.success('Coupon created!');
      setShowCouponForm(false);
      setCouponForm({ code: '', discountPercent: '', validFrom: '', validTo: '' });
      loadData();
    } catch(err) { toast.error(err.response?.data?.message || 'Failed to create coupon'); }
  };

  const deleteCoupon = async (id) => {
    if (!window.confirm('Delete this coupon?')) return;
    try { await couponAPI.delete(id); toast.success('Coupon deleted'); loadData(); }
    catch { toast.error('Failed to delete coupon'); }
  };

  // Car CRUD
  const handleCarSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...carForm, categoryId: carForm.categoryId?Number(carForm.categoryId):null, cityId: carForm.cityId?Number(carForm.cityId):null, showroomId: carForm.showroomId?Number(carForm.showroomId):null, dailyPrice: Number(carForm.dailyPrice), weeklyPrice: Number(carForm.weeklyPrice), year: Number(carForm.year) };
      if (editingCarId) { await carAPI.update(editingCarId, payload); toast.success('Car updated!'); }
      else { await carAPI.create(payload); toast.success('Car created!'); }
      setShowCarForm(false); setEditingCarId(null);
      setCarForm({ model:'', brand:'', year:2025, categoryId:'', cityId:'', showroomId:'', dailyPrice:'', weeklyPrice:'', status:'AVAILABLE', description:'', registrationNumber:'' });
      loadData();
    } catch(err) { toast.error(err.response?.data?.message||'Failed'); }
  };

  const deleteCar = async (id) => { if(!window.confirm('Delete this car?')) return; try { await carAPI.delete(id); toast.success('Deleted'); loadData(); } catch { toast.error('Failed'); } };

  const handleImageUpload = async (carId, e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    const toastId = toast.loading('Uploading image...');
    try {
      await carAPI.uploadImage(carId, formData);
      toast.success('Image uploaded successfully!', { id: toastId });
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to upload image', { id: toastId });
    }
    e.target.value = null;
  };

  const editCar = (car) => {
    setCarForm({ model:car.model, brand:car.brand, year:car.year, categoryId:car.categoryId||'', cityId:car.cityId||'', showroomId:car.showroomId||'', dailyPrice:car.dailyPrice, weeklyPrice:car.weeklyPrice, status:car.status, description:car.description||'', registrationNumber:car.registrationNumber||'' });
    setEditingCarId(car.id); setShowCarForm(true);
  };

  // City CRUD
  const handleCitySubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCityId) { await cityAPI.update(editingCityId, cityForm); toast.success('City updated!'); }
      else { await cityAPI.create(cityForm); toast.success('City added!'); }
      setShowCityForm(false); setEditingCityId(null); setCityForm({ name:'', state:'', country:'India' });
      loadData();
    } catch(err) { toast.error(err.response?.data?.message||'Failed'); }
  };

  const deleteCity = async (id) => { if(!window.confirm('Delete this city?')) return; try { await cityAPI.delete(id); toast.success('Deleted'); loadData(); } catch { toast.error('Failed'); } };

  // Showroom CRUD
  const handleShowroomSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...showroomForm, cityId: Number(showroomForm.cityId) };
      if (editingShowroomId) { await showroomAPI.update(editingShowroomId, payload); toast.success('Showroom updated!'); }
      else { await showroomAPI.create(payload); toast.success('Showroom added!'); }
      setShowShowroomForm(false); setEditingShowroomId(null); setShowroomForm({ name:'', cityId:'', address:'' });
      loadData();
    } catch(err) { toast.error(err.response?.data?.message||'Failed'); }
  };

  const deleteShowroom = async (id) => { if(!window.confirm('Delete this showroom?')) return; try { await showroomAPI.delete(id); toast.success('Deleted'); loadData(); } catch { toast.error('Failed'); } };

  if (loading) return <div className="page"><div className="loading"><div className="spinner"></div></div></div>;

  const sidebarLinks = [
    { key:'dashboard', icon:<FiBarChart2/>, label:'Dashboard' },
    { key:'bookings', icon:<FiList/>, label:'All Bookings' },
    { key:'cars', icon:<FiTruck/>, label:'Manage Cars' },
    { key:'cities', icon:<FiMapPin/>, label:'Manage Cities' },
    { key:'showrooms', icon:<FiMapPin/>, label:'Showrooms' },
    { key:'coupons', icon:<FiTag/>, label:'Coupons' },
    { key:'users', icon:<FiUsers/>, label:'Users' },
    { key:'maintenance', icon:<FiTool/>, label:'Maintenance' },
  ];

  return (
    <div className="page fade-in">
      <div className="container">
        <h1 style={{ marginBottom: '1.5rem' }}><FiGrid style={{ color: 'var(--primary-dark)' }}/> Admin Panel</h1>
        <div className="admin-layout">
          <div className="admin-sidebar">
            {sidebarLinks.map(l => (
              <button key={l.key} className={`sidebar-link ${activeTab===l.key?'active':''}`} onClick={() => setActiveTab(l.key)}>
                {l.icon} {l.label}
              </button>
            ))}
          </div>
          <div className="admin-content">

            {/* DASHBOARD TAB */}
            {activeTab === 'dashboard' && (
              <>
                <div className="stats-grid stagger">
                  <div className="stat-card"><div className="stat-icon"><FiDollarSign/></div><div className="stat-value">₹{stats.revenue.totalRevenue?.toLocaleString()||'0'}</div><div className="stat-label">Total Revenue</div></div>
                  <div className="stat-card"><div className="stat-icon" style={{background:'rgba(52,152,219,0.1)',color:'#2980b9'}}><FiUsers/></div><div className="stat-value">{stats.bookings.total||0}</div><div className="stat-label">Total Bookings</div></div>
                  <div className="stat-card"><div className="stat-icon" style={{background:'rgba(46,204,113,0.1)',color:'#27ae60'}}><FiTruck/></div><div className="stat-value">{stats.cars.total||0}</div><div className="stat-label">Total Cars</div></div>
                  <div className="stat-card"><div className="stat-icon" style={{background:'rgba(46,204,113,0.1)',color:'#27ae60'}}><FiCheckCircle/></div><div className="stat-value">{stats.cars.available||0}</div><div className="stat-label">Available Cars</div></div>
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1.5rem' }}>
                  <div className="card">
                    <h3 style={{ marginBottom:'1rem' }}>Booking Status</h3>
                    {['pending','confirmed','ongoing','completed','cancelled'].map(s => (
                      <div key={s} style={{ display:'flex', justifyContent:'space-between', padding:'0.6rem 0', borderBottom:'1px solid var(--border-light)' }}>
                        <span className={`badge badge-${s}`}>{s.toUpperCase()}</span>
                        <span style={{ fontWeight:600 }}>{stats.bookings[s]||0}</span>
                      </div>
                    ))}
                  </div>
                  <div className="card">
                    <h3 style={{ marginBottom:'1rem' }}>Car Status</h3>
                    {[{l:'Available',v:stats.cars.available,c:'#27ae60'},{l:'Booked',v:stats.cars.booked,c:'var(--primary-dark)'},{l:'Maintenance',v:stats.cars.maintenance,c:'#e67e22'}].map(i => (
                      <div key={i.l} style={{ display:'flex', justifyContent:'space-between', padding:'0.6rem 0', borderBottom:'1px solid var(--border-light)' }}>
                        <span style={{ color:i.c, fontWeight:500 }}>{i.l}</span>
                        <span style={{ fontWeight:600 }}>{i.v||0}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* BOOKINGS TAB */}
            {activeTab === 'bookings' && (
              <div className="table-container">
                <table>
                  <thead><tr><th>ID</th><th>Customer</th><th>Car</th><th>Dates</th><th>Total</th><th>Advance</th><th>Paid</th><th>Status</th><th>Actions</th></tr></thead>
                  <tbody>
                    {allBookings.map(b => (
                      <tr key={b.id}>
                        <td><strong>#{b.id}</strong></td>
                        <td>{b.userName}<br/><span style={{color:'var(--text-muted)',fontSize:'0.78rem'}}>{b.userEmail}</span></td>
                        <td>{b.carBrand} {b.carModel}</td>
                        <td style={{fontSize:'0.82rem'}}>{b.startDate} → {b.endDate}</td>
                        <td style={{fontWeight:600}}>₹{b.rentalAmount?.toLocaleString()||'—'}</td>
                        <td>₹{b.advanceAmount?.toLocaleString()||'0'}</td>
                        <td style={{color:'var(--primary-dark)',fontWeight:600}}>₹{b.paidAmount?.toLocaleString()||0}<br/><span className={`badge badge-${b.paymentStatus?.toLowerCase()}`} style={{marginTop:'5px', fontSize:'0.7rem'}}>{b.paymentStatus||'N/A'}</span></td>
                        <td><span className={`badge badge-${b.status?.toLowerCase()}`}>{b.status}</span></td>
                        <td>
                          {(b.status === 'ONGOING' || b.status === 'CONFIRMED') && (
                            <button className="btn btn-outline" style={{padding:'0.4rem 0.6rem', fontSize:'0.8rem', width:'auto'}} 
                              onClick={() => { setProcessReturnBookingId(b.id); setShowReturnModal(true); }}>
                              Process Return
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {showReturnModal && (
                  <div className="fixed inset-0" style={{position:'fixed', top:0, left:0, right:0, bottom:0, background:'rgba(0,0,0,0.5)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:999}}>
                    <div className="card" style={{width:'90%', maxWidth:'400px', margin:0}}>
                      <h3 style={{marginBottom:'1.5rem'}}>Process Return</h3>
                      <form onSubmit={handleProcessReturn}>
                        <div className="form-group"><label>Extra KM Driven</label><input type="number" className="form-control" value={returnForm.extraKm} onChange={e=>setReturnForm({...returnForm, extraKm:e.target.value})}/></div>
                        <div className="form-group"><label>Late Extra Days</label><input type="number" className="form-control" value={returnForm.extraDays} onChange={e=>setReturnForm({...returnForm, extraDays:e.target.value})}/></div>
                        <div className="form-group"><label>Damage / Penalty Fee (₹)</label><input type="number" className="form-control" value={returnForm.damageFee} onChange={e=>setReturnForm({...returnForm, damageFee:e.target.value})}/></div>
                        <div className="form-group"><label>Late Return Fee (₹)</label><input type="number" className="form-control" value={returnForm.lateFee} onChange={e=>setReturnForm({...returnForm, lateFee:e.target.value})}/></div>
                        <div style={{display:'flex', gap:'1rem', marginTop:'1.5rem'}}>
                          <button type="submit" className="btn btn-primary">Complete Return</button>
                          <button type="button" className="btn btn-outline" onClick={()=>{setShowReturnModal(false); setProcessReturnBookingId(null);}}>Cancel</button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* CARS TAB */}
            {activeTab === 'cars' && (
              <>
                <div style={{ marginBottom:'1rem', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <h2 style={{ fontSize:'1.3rem' }}>Cars ({allCars.length})</h2>
                  <button className="btn btn-primary" style={{ width:'auto' }} onClick={() => { setShowCarForm(!showCarForm); setEditingCarId(null); setCarForm({model:'',brand:'',year:2025,categoryId:'',cityId:'',showroomId:'',dailyPrice:'',weeklyPrice:'',status:'AVAILABLE',description:'',registrationNumber:''}); }}>
                    <FiPlus/> Add Car
                  </button>
                </div>
                {showCarForm && (
                  <div className="card" style={{ marginBottom:'1.5rem' }}>
                    <h3 style={{ marginBottom:'1rem' }}>{editingCarId ? 'Edit Car' : 'Add New Car'}</h3>
                    <form onSubmit={handleCarSubmit}>
                      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'1rem' }}>
                        <div className="form-group"><label>Brand</label><input type="text" className="form-control" value={carForm.brand} onChange={e=>setCarForm({...carForm,brand:e.target.value})} required/></div>
                        <div className="form-group"><label>Model</label><input type="text" className="form-control" value={carForm.model} onChange={e=>setCarForm({...carForm,model:e.target.value})} required/></div>
                        <div className="form-group"><label>Year</label><input type="number" className="form-control" value={carForm.year} onChange={e=>setCarForm({...carForm,year:e.target.value})}/></div>
                        <div className="form-group"><label>Category</label><select className="form-control" value={carForm.categoryId} onChange={e=>setCarForm({...carForm,categoryId:e.target.value})}><option value="">Select</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                        <div className="form-group"><label>City</label><select className="form-control" value={carForm.cityId} onChange={e=>{
                          setCarForm({...carForm, cityId: e.target.value, showroomId: ''});
                        }}><option value="">Select</option>{cities.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                        <div className="form-group"><label>Showroom</label><select className="form-control" value={carForm.showroomId} onChange={e=>setCarForm({...carForm,showroomId:e.target.value})}><option value="">Select</option>{showrooms.filter(s => !carForm.cityId || String(s.city?.id) === String(carForm.cityId)).map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
                        <div className="form-group"><label>Reg. Number</label><input type="text" className="form-control" value={carForm.registrationNumber} onChange={e=>setCarForm({...carForm,registrationNumber:e.target.value})}/></div>
                        <div className="form-group"><label>Daily Price (₹)</label><input type="number" className="form-control" value={carForm.dailyPrice} onChange={e=>setCarForm({...carForm,dailyPrice:e.target.value})} required/></div>
                        <div className="form-group"><label>Weekly Price (₹)</label><input type="number" className="form-control" value={carForm.weeklyPrice} onChange={e=>setCarForm({...carForm,weeklyPrice:e.target.value})}/></div>
                        <div className="form-group"><label>Status</label><select className="form-control" value={carForm.status} onChange={e=>setCarForm({...carForm,status:e.target.value})}><option value="AVAILABLE">Available</option><option value="BOOKED">Booked</option><option value="MAINTENANCE">Maintenance</option><option value="INACTIVE">Inactive</option></select></div>
                      </div>
                      <div className="form-group"><label>Description</label><input type="text" className="form-control" value={carForm.description} onChange={e=>setCarForm({...carForm,description:e.target.value})}/></div>
                      <div style={{ display:'flex', gap:'0.8rem', marginTop:'1rem' }}>
                        <button type="submit" className="btn btn-primary" style={{width:'auto'}}>{editingCarId ? 'Update' : 'Add Car'}</button>
                        <button type="button" className="btn btn-outline" style={{width:'auto'}} onClick={()=>{setShowCarForm(false);setEditingCarId(null);}}>Cancel</button>
                      </div>
                    </form>
                  </div>
                )}
                <div className="table-container">
                  <table>
                    <thead><tr><th>ID</th><th>Brand / Model</th><th>Category</th><th>City</th><th>Price/Day</th><th>Status</th><th>Actions</th></tr></thead>
                    <tbody>
                      {allCars.map(car => (
                        <tr key={car.id}>
                          <td>#{car.id}</td>
                          <td><strong>{car.brand}</strong> {car.model}</td>
                          <td>{car.categoryName||'—'}</td>
                          <td>{car.cityName||'—'}</td>
                          <td style={{color:'var(--primary-dark)',fontWeight:600}}>₹{car.dailyPrice?.toLocaleString()}</td>
                          <td><span className={`badge badge-${car.status?.toLowerCase() === 'available' ? 'confirmed' : 'pending'}`}>{car.status}</span></td>
                          <td>
                            <div style={{display:'flex',gap:'0.3rem'}}>
                              <label className="btn btn-sm btn-outline" style={{ cursor:'pointer', margin:0 }} title="Upload Image">
                                <FiCamera size={12}/>
                                <input type="file" style={{display:'none'}} accept="image/*" onChange={(e) => handleImageUpload(car.id, e)} />
                              </label>
                              <button className="btn btn-sm btn-outline" onClick={()=>editCar(car)} title="Edit"><FiEdit size={12}/></button>
                              <button className="btn btn-sm btn-danger" onClick={()=>deleteCar(car.id)} title="Delete"><FiTrash2 size={12}/></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* CITIES TAB */}
            {activeTab === 'cities' && (
              <>
                <div style={{ marginBottom:'1rem', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <h2 style={{ fontSize:'1.3rem' }}>Cities ({cities.length})</h2>
                  <button className="btn btn-primary" style={{ width:'auto' }} onClick={() => { setShowCityForm(!showCityForm); setEditingCityId(null); setCityForm({name:'',state:'',country:'India'}); }}>
                    <FiPlus/> Add City
                  </button>
                </div>
                {showCityForm && (
                  <div className="card" style={{ marginBottom:'1.5rem' }}>
                    <h3 style={{ marginBottom:'1rem' }}>{editingCityId ? 'Edit City' : 'Add New City'}</h3>
                    <form onSubmit={handleCitySubmit}>
                      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'1rem' }}>
                        <div className="form-group"><label>City Name</label><input type="text" className="form-control" value={cityForm.name} onChange={e=>setCityForm({...cityForm,name:e.target.value})} required/></div>
                        <div className="form-group"><label>State</label><input type="text" className="form-control" value={cityForm.state} onChange={e=>setCityForm({...cityForm,state:e.target.value})} required/></div>
                        <div className="form-group"><label>Country</label><input type="text" className="form-control" value={cityForm.country} onChange={e=>setCityForm({...cityForm,country:e.target.value})}/></div>
                      </div>
                      <div style={{ display:'flex', gap:'0.8rem', marginTop:'1rem' }}>
                        <button type="submit" className="btn btn-primary" style={{width:'auto'}}>{editingCityId ? 'Update' : 'Add City'}</button>
                        <button type="button" className="btn btn-outline" style={{width:'auto'}} onClick={()=>{setShowCityForm(false);setEditingCityId(null);}}>Cancel</button>
                      </div>
                    </form>
                  </div>
                )}
                <div className="table-container">
                  <table>
                    <thead><tr><th>ID</th><th>Name</th><th>State</th><th>Country</th><th>Actions</th></tr></thead>
                    <tbody>
                      {cities.map(city => (
                        <tr key={city.id}>
                          <td>#{city.id}</td>
                          <td><strong>{city.name}</strong></td>
                          <td>{city.state}</td>
                          <td>{city.country}</td>
                          <td>
                            <div style={{display:'flex',gap:'0.3rem'}}>
                              <button className="btn btn-sm btn-outline" onClick={()=>{setCityForm({name:city.name,state:city.state,country:city.country});setEditingCityId(city.id);setShowCityForm(true);}}><FiEdit size={12}/></button>
                              <button className="btn btn-sm btn-danger" onClick={()=>deleteCity(city.id)}><FiTrash2 size={12}/></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* SHOWROOMS TAB */}
            {activeTab === 'showrooms' && (
              <>
                <div style={{ marginBottom:'1rem', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <h2 style={{ fontSize:'1.3rem' }}>Showrooms ({showrooms.length})</h2>
                  <button className="btn btn-primary" style={{ width:'auto' }} onClick={() => { setShowShowroomForm(!showShowroomForm); setEditingShowroomId(null); setShowroomForm({name:'',cityId:'',address:''}); }}>
                    <FiPlus/> Add Showroom
                  </button>
                </div>
                {showShowroomForm && (
                  <div className="card" style={{ marginBottom:'1.5rem' }}>
                    <h3 style={{ marginBottom:'1rem' }}>{editingShowroomId ? 'Edit Showroom' : 'Add New Showroom'}</h3>
                    <form onSubmit={handleShowroomSubmit}>
                      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'1rem' }}>
                        <div className="form-group"><label>Showroom Name</label><input type="text" className="form-control" value={showroomForm.name} onChange={e=>setShowroomForm({...showroomForm,name:e.target.value})} required/></div>
                        <div className="form-group"><label>City</label><select className="form-control" value={showroomForm.cityId} onChange={e=>setShowroomForm({...showroomForm,cityId:e.target.value})} required><option value="">Select</option>{cities.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                        <div className="form-group"><label>Address</label><input type="text" className="form-control" value={showroomForm.address} onChange={e=>setShowroomForm({...showroomForm,address:e.target.value})} required/></div>
                      </div>
                      <div style={{ display:'flex', gap:'0.8rem', marginTop:'1rem' }}>
                        <button type="submit" className="btn btn-primary" style={{width:'auto'}}>{editingShowroomId ? 'Update' : 'Add Showroom'}</button>
                        <button type="button" className="btn btn-outline" style={{width:'auto'}} onClick={()=>{setShowShowroomForm(false);setEditingShowroomId(null);}}>Cancel</button>
                      </div>
                    </form>
                  </div>
                )}
                <div className="table-container">
                  <table>
                    <thead><tr><th>ID</th><th>Name</th><th>City</th><th>Address</th><th>Actions</th></tr></thead>
                    <tbody>
                      {showrooms.map(s => (
                        <tr key={s.id}>
                          <td>#{s.id}</td>
                          <td><strong>{s.name}</strong></td>
                          <td>{s.city?.name||'—'}</td>
                          <td>{s.address}</td>
                          <td>
                            <div style={{display:'flex',gap:'0.3rem'}}>
                              <button className="btn btn-sm btn-outline" onClick={()=>{setShowroomForm({name:s.name,cityId:s.city?.id||'',address:s.address});setEditingShowroomId(s.id);setShowShowroomForm(true);}}><FiEdit size={12}/></button>
                              <button className="btn btn-sm btn-danger" onClick={()=>deleteShowroom(s.id)}><FiTrash2 size={12}/></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* COUPONS TAB */}
            {activeTab === 'coupons' && (
              <>
                <div style={{ marginBottom:'1rem', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <h2 style={{ fontSize:'1.3rem' }}>Coupons ({coupons.length})</h2>
                  <button className="btn btn-primary" style={{ width:'auto' }} onClick={() => setShowCouponForm(!showCouponForm)}>
                    <FiPlus/> Create Coupon
                  </button>
                </div>

                {showCouponForm && (
                  <div className="card" style={{ marginBottom:'1.5rem', borderTop:'4px solid var(--primary)' }}>
                    <h3 style={{ marginBottom:'1rem' }}>🏷️ New Coupon</h3>
                    <form onSubmit={handleCouponSubmit}>
                      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
                        <div className="form-group">
                          <label>Coupon Code</label>
                          <input type="text" className="form-control" placeholder="e.g. SAVE20" value={couponForm.code}
                            onChange={e => setCouponForm({...couponForm, code: e.target.value.toUpperCase()})} required />
                        </div>
                        <div className="form-group">
                          <label>Discount %</label>
                          <input type="number" className="form-control" placeholder="e.g. 20" min="1" max="100" value={couponForm.discountPercent}
                            onChange={e => setCouponForm({...couponForm, discountPercent: e.target.value})} required />
                        </div>
                        <div className="form-group">
                          <label>Valid From</label>
                          <input type="date" className="form-control" value={couponForm.validFrom}
                            onChange={e => setCouponForm({...couponForm, validFrom: e.target.value})} required />
                        </div>
                        <div className="form-group">
                          <label>Valid To</label>
                          <input type="date" className="form-control" value={couponForm.validTo}
                            min={couponForm.validFrom} onChange={e => setCouponForm({...couponForm, validTo: e.target.value})} required />
                        </div>
                      </div>
                      <div style={{ display:'flex', gap:'0.8rem', marginTop:'1rem' }}>
                        <button type="submit" className="btn btn-primary" style={{width:'auto'}}>Create Coupon</button>
                        <button type="button" className="btn btn-outline" style={{width:'auto'}} onClick={() => setShowCouponForm(false)}>Cancel</button>
                      </div>
                    </form>
                  </div>
                )}

                <div className="table-container">
                  <table>
                    <thead><tr><th>ID</th><th>Code</th><th>Discount</th><th>Valid From</th><th>Valid To</th><th>Status</th><th>Action</th></tr></thead>
                    <tbody>
                      {coupons.map(c => {
                        const today = new Date().toISOString().split('T')[0];
                        const isActive = c.validFrom <= today && today <= c.validTo;
                        return (
                          <tr key={c.id}>
                            <td>#{c.id}</td>
                            <td><strong style={{ fontFamily:'Poppins', letterSpacing:1, color:'var(--primary-dark)', fontSize:'1rem' }}>{c.code}</strong></td>
                            <td><span style={{ fontWeight:700, fontSize:'1.1rem', color:'var(--primary-dark)' }}>{c.discountPercent}%</span> OFF</td>
                            <td style={{ fontSize:'0.85rem' }}>{c.validFrom}</td>
                            <td style={{ fontSize:'0.85rem' }}>{c.validTo}</td>
                            <td><span className={`badge ${isActive ? 'badge-confirmed' : 'badge-cancelled'}`}>{isActive ? 'ACTIVE' : 'EXPIRED'}</span></td>
                            <td>
                              <button className="btn btn-sm btn-danger" onClick={() => deleteCoupon(c.id)}><FiTrash2 size={12}/></button>
                            </td>
                          </tr>
                        );
                      })}
                      {coupons.length === 0 && (
                        <tr><td colSpan={7} style={{ textAlign:'center', color:'var(--text-muted)', padding:'2rem' }}>No coupons yet. Create one above.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* USERS TAB */}
            {activeTab === 'users' && (
              <>
                <h2 style={{ fontSize:'1.3rem', marginBottom:'1rem' }}>Registered Users ({Array.isArray(users) ? users.length : 0})</h2>
                <div className="table-container">
                  <table>
                    <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>City</th><th>Role</th><th>Joined</th></tr></thead>
                    <tbody>
                      {(Array.isArray(users) ? users : []).map(u => (
                        <tr key={u.id}>
                          <td>#{u.id}</td>
                          <td><strong>{u.name}</strong></td>
                          <td>{u.email}</td>
                          <td>{u.phone||'—'}</td>
                          <td>{u.cityName||'—'}</td>
                          <td><span className={`badge ${u.role==='SUPER_ADMIN'?'badge-confirmed':'badge-ongoing'}`}>{u.role}</span></td>
                          <td style={{fontSize:'0.82rem'}}>{u.createdAt?.substring(0,10)||'—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
            
            {/* MAINTENANCE TAB */}
            {activeTab === 'maintenance' && (
              <>
                <div style={{ marginBottom:'1rem', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <h2 style={{ fontSize:'1.3rem' }}>Vehicle Maintenance ({maintenanceList.length})</h2>
                  <button className="btn btn-primary" style={{ width:'auto' }} onClick={() => setShowMaintenanceForm(!showMaintenanceForm)}>
                    <FiPlus/> Log Maintenance
                  </button>
                </div>
                {showMaintenanceForm && (
                  <div className="card" style={{ marginBottom:'1.5rem' }}>
                    <h3 style={{ marginBottom:'1rem' }}>Add Maintenance Log</h3>
                    <form onSubmit={handleMaintenanceSubmit}>
                      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
                        <div className="form-group"><label>Select Car</label><select className="form-control" value={maintenanceForm.carId} onChange={e=>setMaintenanceForm({...maintenanceForm, carId:e.target.value})} required><option value="">Select</option>{allCars.map(c=><option key={c.id} value={c.id}>{c.brand} {c.model} ({c.registrationNumber})</option>)}</select></div>
                        <div className="form-group"><label>Service Date</label><input type="date" className="form-control" value={maintenanceForm.serviceDate} onChange={e=>setMaintenanceForm({...maintenanceForm, serviceDate:e.target.value})} required/></div>
                        <div className="form-group"><label>Cost (₹)</label><input type="number" className="form-control" value={maintenanceForm.cost} onChange={e=>setMaintenanceForm({...maintenanceForm, cost:e.target.value})} required/></div>
                        <div className="form-group"><label>Status</label><select className="form-control" value={maintenanceForm.status} onChange={e=>setMaintenanceForm({...maintenanceForm, status:e.target.value})} required><option value="SCHEDULED">Scheduled</option><option value="IN_PROGRESS">In Progress</option><option value="COMPLETED">Completed</option></select></div>
                      </div>
                      <div className="form-group"><label>Description / Notes</label><input type="text" className="form-control" value={maintenanceForm.description} onChange={e=>setMaintenanceForm({...maintenanceForm, description:e.target.value})} /></div>
                      <div style={{ display:'flex', gap:'0.8rem', marginTop:'1rem' }}>
                        <button type="submit" className="btn btn-primary" style={{width:'auto'}}>Save Log</button>
                        <button type="button" className="btn btn-outline" style={{width:'auto'}} onClick={()=>setShowMaintenanceForm(false)}>Cancel</button>
                      </div>
                    </form>
                  </div>
                )}
                <div className="table-container">
                  <table>
                    <thead><tr><th>ID</th><th>Car</th><th>Date</th><th>Description</th><th>Cost</th><th>Status</th></tr></thead>
                    <tbody>
                      {maintenanceList.map(m => (
                        <tr key={m.id}>
                          <td><strong>#{m.id}</strong></td>
                          <td>{m.carBrand} {m.carModel}<br/><span style={{fontSize:'0.75rem',color:'var(--text-muted)'}}>{m.registrationNumber}</span></td>
                          <td>{m.serviceDate}</td>
                          <td>{m.description}</td>
                          <td style={{color:'var(--primary-dark)',fontWeight:600}}>₹{m.cost?.toLocaleString()||'0'}</td>
                          <td><span className={`badge badge-${m.status?.toLowerCase()}`}>{m.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
