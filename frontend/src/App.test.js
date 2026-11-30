import { fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';
import ShopContextProvider from './Context/ShopContext';
import catalog from './Components/Assests/all_product';

test('finds a product, saves it, and updates its bag quantity', async () => {
  window.scrollTo = jest.fn();
  global.fetch = jest.fn().mockResolvedValue({ ok:true, json: async () => catalog });
  render(<ShopContextProvider><App/></ShopContextProvider>);
  const product = catalog[0];
  fireEvent.change(screen.getByRole('searchbox', {hidden:true}), {target:{value:product.name}});
  fireEvent.click(screen.getByRole('button',{name:'Submit search'}));
  const card = await screen.findByRole('article');
  fireEvent.click(within(card).getByRole('button',{name:'Save '+product.name}));
  fireEvent.click(screen.getByRole('link',{name:'Saved',exact:true}));
  fireEvent.click(screen.getByText(product.name));
  fireEvent.click(screen.getByRole('button',{name:/add to bag/i}));
  fireEvent.click(screen.getByRole('link',{name:'Bag · 1'}));
  fireEvent.click(screen.getByRole('button',{name:'Increase '+product.name}));
  expect(screen.getByRole('link',{name:'Bag · 2'})).toBeInTheDocument();
});
