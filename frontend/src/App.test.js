import { fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';
import ShopContextProvider from './Context/ShopContext';
import catalog from './Components/Assests/all_product';

test('finds a product, saves it, and updates its bag quantity', async () => {
  window.scrollTo = jest.fn();
  localStorage.setItem('auth-token','test.'+btoa(JSON.stringify({user:{id:1}}))+'.test');
  global.fetch = jest.fn(async url => ({ ok:true, json: async () => url.endsWith('/allproducts') ? catalog : {} }));
  render(<ShopContextProvider><App/></ShopContextProvider>);
  const product = catalog[0];
  fireEvent.change(screen.getByRole('searchbox', {hidden:true}), {target:{value:product.name}});
  fireEvent.click(screen.getByRole('button',{name:'Submit search'}));
  const card = await screen.findByRole('article');
  fireEvent.click(within(card).getByRole('button',{name:'Save '+product.name}));
  fireEvent.click(screen.getByRole('link',{name:'Saved',exact:true}));
  fireEvent.click(screen.getByText(product.name));
  fireEvent.click(screen.getByRole('button',{name:/add to bag/i}));
  fireEvent.click(await screen.findByRole('link',{name:'Bag · 1'}));
  fireEvent.click(screen.getByRole('button',{name:'Increase '+product.name}));
  expect(await screen.findByRole('link',{name:'Bag · 2'})).toBeInTheDocument();
});

test('guests see the homepage with an empty bag and must sign in to open it', async () => {
  localStorage.clear();
  global.fetch = jest.fn().mockResolvedValue({ok:true, json:async () => catalog});
  localStorage.setItem('shopper-bag', JSON.stringify({1:2}));
  window.history.replaceState({}, '', '/');
  render(<ShopContextProvider><App/></ShopContextProvider>);
  expect(screen.getByText('Collection picks')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('link',{name:'Bag · 0'}));
  expect(await screen.findByText('Sign in to continue shopping.')).toBeInTheDocument();
  expect(window.location.pathname).toBe('/login');
});
