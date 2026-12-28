import { useRouter } from 'expo-router';
import { useMemo, useRef } from 'react';

import { addInvoice, copyOf, emptyInvoice } from '../data/invoiceRepository';
import type { Invoice } from '../domain/invoice';
import { makeBills, type Client } from '../domain/office';
import { useToday } from '../kit/useToday';
import { useData } from '../store';

export function useOffice() {
  const { data, change } = useData();
  const today = useToday();
  const bills = useMemo(() => makeBills(data.invoices, today), [data, today]);
  return { ...data, bills, today, change };
}

/** Makes an invoice with the next number and opens it: empty, for a client, or as a copy. */
export function useNewInvoice() {
  const router = useRouter();
  const { business, today, change } = useOffice();
  const busy = useRef(false);
  return async (from: { client?: Client; copy?: Invoice } = {}) => {
    if (busy.current) return; // a second fast tap
    busy.current = true;
    let id = 0;
    const done = await change(async (db) => {
      id = await addInvoice(db, from.copy ? copyOf(from.copy, business, today) : emptyInvoice(business, today, from.client));
    });
    busy.current = false;
    if (done) router.push(`/edit/${id}?fresh=1`);
  };
}
