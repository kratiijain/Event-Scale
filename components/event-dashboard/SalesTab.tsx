
import React, { useState } from 'react';
import { ShoppingBag, Plus, Edit2, Image as ImageIcon, UploadCloud, Trash2, X } from 'lucide-react';
import { Event, InventoryItem, ProductOption, ProductVariant } from '../../types';

interface SalesTabProps {
  event: Event;
  onUpdateEvent: (event: Event) => void;
}

export const SalesTab: React.FC<SalesTabProps> = ({ event, onUpdateEvent }) => {
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<InventoryItem | null>(null);
  
  const [prodForm, setProdForm] = useState<InventoryItem>({
      id: '',
      name: '',
      description: '',
      active: true,
      images: [],
      price: 0,
      stock: 0,
      sold: 0,
      hasVariants: false,
      options: [],
      variants: []
  });
  
  const [optionInputValues, setOptionInputValues] = useState<Record<string, string>>({});

  const handleAddProduct = () => {
    setProdForm({
        id: `inv-${Date.now()}`,
        name: '',
        description: '',
        active: true,
        images: [],
        price: 0,
        stock: 0,
        sold: 0,
        hasVariants: false,
        options: [],
        variants: []
    });
    setOptionInputValues({}); 
    setEditingProduct(null);
    setShowProductModal(true);
  };

  const handleEditProduct = (item: InventoryItem) => {
    setProdForm({ ...item });
    
    // Initialize input values from existing options for display
    const inputs: Record<string, string> = {};
    if (item.options) {
        item.options.forEach(opt => {
            inputs[opt.id] = opt.values.join(', ');
        });
    }
    setOptionInputValues(inputs);

    setEditingProduct(item);
    setShowProductModal(true);
  };

  const handleSaveProduct = () => {
      let updatedInventory = event.inventory ? [...event.inventory] : [];
      
      if (editingProduct) {
          updatedInventory = updatedInventory.map(i => i.id === prodForm.id ? prodForm : i);
      } else {
          updatedInventory.push(prodForm);
      }

      onUpdateEvent({ ...event, inventory: updatedInventory });
      setShowProductModal(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
          const newImages: string[] = [];
          Array.from(e.target.files).forEach(file => {
              const objectUrl = URL.createObjectURL(file as Blob);
              newImages.push(objectUrl);
          });
          setProdForm(prev => ({ ...prev, images: [...prev.images, ...newImages] }));
      }
  };

  const handleImageRemove = (index: number) => {
      setProdForm(prev => ({ ...prev, images: prev.images.filter((_, i) => i !== index) }));
  };

  const handleSetMainImage = (index: number) => {
      setProdForm(prev => {
          const newImages = [...prev.images];
          const [moved] = newImages.splice(index, 1);
          newImages.unshift(moved);
          return { ...prev, images: newImages };
      });
  };

  const handleAddOption = () => {
      const newId = `opt-${Date.now()}`;
      const newOption: ProductOption = {
          id: newId,
          name: '',
          values: []
      };
      setProdForm(prev => ({ ...prev, options: [...prev.options, newOption] }));
      setOptionInputValues(prev => ({ ...prev, [newId]: '' }));
  };

  const handleUpdateOptionName = (idx: number, name: string) => {
      const newOpts = [...prodForm.options];
      newOpts[idx].name = name;
      setProdForm(prev => ({ ...prev, options: newOpts }));
  };

  const handleUpdateOptionValues = (idx: number, valuesStr: string) => {
      const newOpts = [...prodForm.options];
      const optId = newOpts[idx].id;
      
      // Update the raw input state to allow typing "Red, "
      setOptionInputValues(prev => ({ ...prev, [optId]: valuesStr }));

      // Parse and update the actual data model (filter empty strings)
      newOpts[idx].values = valuesStr.split(',').map(v => v.trim()).filter(Boolean);
      setProdForm(prev => ({ ...prev, options: newOpts }));
  };

  const handleGenerateVariants = () => {
      const options = prodForm.options.filter(o => o.name && o.values.length > 0);
      if (options.length === 0) return;

      const generateCombinations = (opts: ProductOption[], index = 0, current: Record<string, string> = {}): any[] => {
          if (index === opts.length) return [current];
          const option = opts[index];
          let combinations: any[] = [];
          
          option.values.forEach(val => {
              combinations = combinations.concat(
                  generateCombinations(opts, index + 1, { ...current, [option.name]: val })
              );
          });
          return combinations;
      };

      const combinations = generateCombinations(options);
      
      const newVariants: ProductVariant[] = combinations.map((combo, idx) => {
          // Check if variant exists to preserve data
          const existing = prodForm.variants.find(v => {
              return Object.entries(combo).every(([k, val]) => v.options[k] === val);
          });

          if (existing) return existing;

          return {
              id: `var-${Date.now()}-${idx}`,
              name: Object.values(combo).join(' / '),
              price: prodForm.price || 0,
              stock: prodForm.stock || 0,
              sold: 0,
              options: combo as Record<string, string>
          };
      });

      setProdForm(prev => ({ ...prev, variants: newVariants }));
  };

  const handleVariantChange = (id: string, field: 'price' | 'stock', value: number) => {
      setProdForm(prev => ({
          ...prev,
          variants: prev.variants.map(v => v.id === id ? { ...v, [field]: value } : v)
      }));
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 animate-in fade-in">
      <div className="flex justify-between items-center mb-6">
         <div>
            <h3 className="font-bold text-slate-900">Sales Items / Merchandise</h3>
            <p className="text-sm text-slate-500">Manage products and inventory available for purchase.</p>
         </div>
         <button onClick={handleAddProduct} className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-bold hover:bg-primary-700 transition-colors flex items-center gap-2">
            <Plus size={16} /> Add Item
         </button>
      </div>
      
      {event.inventory && event.inventory.length > 0 ? (
         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {event.inventory.map(item => (
               <div key={item.id} className="flex gap-4 p-4 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors group">
                  <div className="w-24 h-24 bg-slate-100 rounded-lg overflow-hidden shrink-0 relative">
                     {item.images && item.images.length > 0 ? (
                        <img src={item.images[0]} alt={item.name} className="w-full h-full object-cover" />
                     ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-300">
                           <ShoppingBag size={24} />
                        </div>
                     )}
                     {item.images.length > 1 && (
                         <span className="absolute bottom-1 right-1 bg-black/50 text-white text-[10px] px-1.5 rounded font-medium">+{item.images.length - 1}</span>
                     )}
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col">
                     <div className="flex justify-between items-start">
                        <h4 className="font-bold text-slate-900 truncate pr-2">{item.name}</h4>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${item.active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                           {item.active ? 'Active' : 'Inactive'}
                        </span>
                     </div>
                     <p className="text-xs text-slate-500 line-clamp-2 mb-2 h-8">{item.description || 'No description'}</p>
                     
                     <div className="mt-auto flex items-end justify-between">
                        <div>
                            <p className="text-sm font-bold text-slate-900">
                                {item.hasVariants ? (
                                    <span className="text-slate-600 text-xs font-normal">Variable Price</span>
                                ) : (
                                    `R ${item.price?.toLocaleString()}`
                                )}
                            </p>
                            <p className="text-[10px] text-slate-500">
                                Stock: {item.hasVariants 
                                    ? item.variants.reduce((acc, v) => acc + (v.stock - v.sold), 0) 
                                    : ((item.stock || 0) - (item.sold || 0))
                                } remaining
                            </p>
                        </div>
                        <button 
                            onClick={() => handleEditProduct(item)}
                            className="px-3 py-1.5 bg-white border border-slate-200 hover:border-primary-500 hover:text-primary-600 text-slate-600 rounded-lg text-xs font-bold transition-all flex items-center gap-1"
                        >
                            <Edit2 size={12} /> Edit
                        </button>
                     </div>
                  </div>
               </div>
            ))}
         </div>
      ) : (
         <div className="text-center py-12 text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
            <ShoppingBag size={48} className="mx-auto mb-3 opacity-50" />
            <p>No sales items configured.</p>
         </div>
      )}

      {/* Product Editor Modal */}
      {showProductModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
              <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto m-4 flex flex-col animate-in zoom-in-95">
                  <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50 sticky top-0 z-10">
                      <div>
                          <h3 className="text-lg font-bold text-slate-900">{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
                          <p className="text-xs text-slate-500">Configure inventory and options.</p>
                      </div>
                      <button onClick={() => setShowProductModal(false)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
                  </div>

                  <div className="p-6 space-y-8">
                      {/* Basic Info */}
                      <section className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              <div className="md:col-span-2 space-y-1.5">
                                  <label className="text-xs font-bold text-slate-500 uppercase">Product Name</label>
                                  <input 
                                      className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none text-sm"
                                      value={prodForm.name}
                                      onChange={(e) => setProdForm({...prodForm, name: e.target.value})}
                                      placeholder="e.g. Event T-Shirt"
                                  />
                              </div>
                              <div className="space-y-1.5">
                                  <label className="text-xs font-bold text-slate-500 uppercase">Status</label>
                                  <select 
                                      className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none text-sm bg-white"
                                      value={prodForm.active ? 'active' : 'inactive'}
                                      onChange={(e) => setProdForm({...prodForm, active: e.target.value === 'active'})}
                                  >
                                      <option value="active">Active</option>
                                      <option value="inactive">Inactive</option>
                                  </select>
                              </div>
                          </div>
                          <div className="space-y-1.5">
                              <label className="text-xs font-bold text-slate-500 uppercase">Description</label>
                              <textarea 
                                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none text-sm h-20"
                                  value={prodForm.description || ''}
                                  onChange={(e) => setProdForm({...prodForm, description: e.target.value})}
                                  placeholder="Describe the product..."
                              />
                          </div>
                      </section>

                      {/* Images */}
                      <section className="space-y-4">
                          <div className="flex items-center justify-between">
                            <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
                              <ImageIcon size={14} /> Product Images
                            </label>
                            <span className="text-[10px] text-slate-400">First image is the main display image</span>
                          </div>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                              {/* Upload Button */}
                              <div className="sm:col-span-1 aspect-square border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center text-center hover:border-primary-500 hover:bg-primary-50/50 transition-all cursor-pointer relative group">
                                  <input 
                                      type="file" 
                                      multiple 
                                      accept="image/*"
                                      onChange={handleImageUpload}
                                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                      title="Upload images"
                                  />
                                  <div className="bg-slate-100 text-slate-400 group-hover:bg-white group-hover:text-primary-600 p-2.5 rounded-full mb-2 transition-colors shadow-sm">
                                      <UploadCloud size={20} />
                                  </div>
                                  <p className="text-xs font-bold text-slate-600 group-hover:text-primary-700">Upload</p>
                              </div>

                              {/* Image List */}
                              {prodForm.images.map((img, idx) => (
                                  <div key={idx} className="relative aspect-square rounded-xl border border-slate-200 group overflow-hidden bg-slate-100 shadow-sm">
                                      <img src={img} className="w-full h-full object-cover" alt={`Product ${idx + 1}`} />
                                      
                                      {/* Badges */}
                                      {idx === 0 && (
                                          <div className="absolute top-2 left-2 bg-primary-600/90 backdrop-blur-sm text-white text-[10px] px-2 py-0.5 rounded-full font-bold shadow-sm z-10">
                                              Main
                                          </div>
                                      )}

                                      {/* Overlay Actions */}
                                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                                          {idx !== 0 && (
                                              <button 
                                                  onClick={() => handleSetMainImage(idx)} 
                                                  className="px-3 py-1.5 bg-white/90 hover:bg-white text-slate-900 text-[10px] font-bold rounded-lg shadow-sm transition-transform hover:scale-105"
                                              >
                                                  Set as Main
                                              </button>
                                          )}
                                          <button 
                                              onClick={() => handleImageRemove(idx)} 
                                              className="p-2 bg-red-500/90 hover:bg-red-600 text-white rounded-lg shadow-sm transition-transform hover:scale-105"
                                              title="Remove image"
                                          >
                                              <Trash2 size={14}/>
                                          </button>
                                      </div>
                                  </div>
                              ))}
                          </div>
                      </section>

                      {/* Pricing & Variants */}
                      <section className="space-y-4 pt-4 border-t border-slate-100">
                          <div className="flex items-center justify-between">
                             <label className="text-sm font-bold text-slate-900 flex items-center gap-2">
                                <ShoppingBag size={16} /> Pricing & Inventory
                             </label>
                             <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-lg">
                                 <button 
                                    onClick={() => setProdForm(p => ({...p, hasVariants: false}))}
                                    className={`px-3 py-1 text-xs font-bold rounded transition-colors ${!prodForm.hasVariants ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
                                 >
                                    Simple
                                 </button>
                                 <button 
                                    onClick={() => setProdForm(p => ({...p, hasVariants: true}))}
                                    className={`px-3 py-1 text-xs font-bold rounded transition-colors ${prodForm.hasVariants ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
                                 >
                                    Variable
                                 </button>
                             </div>
                          </div>

                          {!prodForm.hasVariants ? (
                              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100 animate-in fade-in">
                                  <div className="space-y-1.5">
                                      <label className="text-xs font-bold text-slate-500 uppercase">Price (R)</label>
                                      <input 
                                          type="number"
                                          className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none text-sm"
                                          value={prodForm.price || ''}
                                          onChange={(e) => setProdForm({...prodForm, price: parseFloat(e.target.value) || 0})}
                                      />
                                  </div>
                                  <div className="space-y-1.5">
                                      <label className="text-xs font-bold text-slate-500 uppercase">Stock Level</label>
                                      <input 
                                          type="number"
                                          className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none text-sm"
                                          value={prodForm.stock || ''}
                                          onChange={(e) => setProdForm({...prodForm, stock: parseInt(e.target.value) || 0})}
                                      />
                                  </div>
                              </div>
                          ) : (
                              <div className="space-y-6 animate-in fade-in">
                                  {/* Define Options */}
                                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3">
                                      <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Product Options</h4>
                                      <p className="text-xs text-slate-400 mb-2">Define options like "Size" or "Color" and separate values with a comma.</p>
                                      {prodForm.options.map((opt, idx) => (
                                          <div key={opt.id} className="grid grid-cols-3 gap-3 items-start">
                                              <input 
                                                  placeholder="Option Name (e.g. Size)"
                                                  className="col-span-1 px-3 py-2 border border-slate-200 rounded-lg text-sm"
                                                  value={opt.name}
                                                  onChange={(e) => handleUpdateOptionName(idx, e.target.value)}
                                              />
                                              <input 
                                                  placeholder="Values (comma separated e.g. S, M, L)"
                                                  className="col-span-2 px-3 py-2 border border-slate-200 rounded-lg text-sm"
                                                  value={optionInputValues[opt.id] !== undefined ? optionInputValues[opt.id] : opt.values.join(', ')}
                                                  onChange={(e) => handleUpdateOptionValues(idx, e.target.value)}
                                              />
                                          </div>
                                      ))}
                                      <div className="flex gap-2 mt-2">
                                          <button onClick={handleAddOption} className="text-xs font-bold text-primary-600 hover:underline">+ Add Another Option</button>
                                          <button onClick={handleGenerateVariants} className="ml-auto px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-xs font-bold transition-colors">Generate Variants</button>
                                      </div>
                                  </div>

                                  {/* Variant Table */}
                                  {prodForm.variants.length > 0 && (
                                      <div className="border border-slate-200 rounded-xl overflow-hidden">
                                          <table className="w-full text-left text-sm">
                                              <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold">
                                                  <tr>
                                                      <th className="px-4 py-2">Variant</th>
                                                      <th className="px-4 py-2 w-32">Price (R)</th>
                                                      <th className="px-4 py-2 w-32">Stock</th>
                                                  </tr>
                                              </thead>
                                              <tbody className="divide-y divide-slate-100">
                                                  {prodForm.variants.map((v) => (
                                                      <tr key={v.id}>
                                                          <td className="px-4 py-2 font-medium text-slate-700">{v.name}</td>
                                                          <td className="px-4 py-2">
                                                              <input 
                                                                  type="number"
                                                                  className="w-full px-2 py-1 border border-slate-200 rounded text-sm"
                                                                  value={v.price}
                                                                  onChange={(e) => handleVariantChange(v.id, 'price', parseFloat(e.target.value) || 0)}
                                                              />
                                                          </td>
                                                          <td className="px-4 py-2">
                                                              <input 
                                                                  type="number"
                                                                  className="w-full px-2 py-1 border border-slate-200 rounded text-sm"
                                                                  value={v.stock}
                                                                  onChange={(e) => handleVariantChange(v.id, 'stock', parseInt(e.target.value) || 0)}
                                                              />
                                                          </td>
                                                      </tr>
                                                  ))}
                                              </tbody>
                                          </table>
                                      </div>
                                  )}
                              </div>
                          )}
                      </section>
                  </div>

                  <div className="p-6 border-t border-slate-100 flex justify-end gap-3 sticky bottom-0 bg-white z-10">
                      <button onClick={() => setShowProductModal(false)} className="px-4 py-2 text-slate-600 font-bold text-sm hover:bg-slate-50 rounded-lg">Cancel</button>
                      <button onClick={handleSaveProduct} className="px-6 py-2 bg-primary-600 text-white font-bold text-sm rounded-lg hover:bg-primary-700 shadow-md">Save Product</button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
