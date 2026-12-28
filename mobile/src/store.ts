import { loadOffice } from './data/invoiceRepository';
import { createStore } from './kit/data/createStore';

export const { DataProvider, useData } = createStore(loadOffice);
