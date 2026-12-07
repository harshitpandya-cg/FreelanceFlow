"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Download, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function InvoiceDetailPage() {
  const params = useParams<{ id: string }>();
  const [invoice, setInvoice] = React.useState<any>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    fetch(`/api/invoices/${params.id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setInvoice(data.data);
      })
      .finally(() => setIsLoading(false));
  }, [params.id]);

  const handleDownloadPdf = async () => {
    if (!invoice) return;
    const { Document, Page, Text, View, StyleSheet, pdf } = await import("@react-pdf/renderer");
    const pdfStyles = StyleSheet.create({
      page: { padding: 40, fontSize: 11, fontFamily: "Helvetica" },
      header: { flexDirection: "row", justifyContent: "space-between", marginBottom: 24 },
      title: { fontSize: 20, fontWeight: "bold" },
      row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: "#e2e8f0" },
      totalRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 12, fontWeight: "bold" },
    });
    const doc = (
      <Document>
        <Page size="A4" style={pdfStyles.page}>
          <View style={pdfStyles.header}>
            <View>
              <Text style={pdfStyles.title}>INVOICE {invoice.invoiceNumber}</Text>
              <Text>Status: {invoice.status}</Text>
            </View>
            <View>
              <Text>Issued: {formatDate(invoice.issueDate)}</Text>
              <Text>Due: {formatDate(invoice.dueDate)}</Text>
            </View>
          </View>
          <View style={{ marginBottom: 20 }}>
            <Text style={{ fontWeight: "bold" }}>Bill To:</Text>
            <Text>{invoice.client?.fullName || "Client"}</Text>
            <Text>{invoice.client?.email || ""}</Text>
          </View>
          {invoice.lineItems?.map((item: any, idx: number) => (
            <View key={idx} style={pdfStyles.row}>
              <Text>{item.description} (x{item.quantity})</Text>
              <Text>{formatCurrency(item.quantity * item.unitPrice)}</Text>
            </View>
          ))}
          <View style={pdfStyles.totalRow}>
            <Text>Total</Text>
            <Text>{formatCurrency(invoice.total)}</Text>
          </View>
          <View style={pdfStyles.totalRow}>
            <Text>Balance Due</Text>
            <Text>{formatCurrency(invoice.balance)}</Text>
          </View>
        </Page>
      </Document>
    );
    const blob = await pdf(doc).toBlob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${invoice.invoiceNumber}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (isLoading) return <Skeleton className="h-96 rounded-2xl" />;
  if (!invoice) return <p className="text-sm text-slate-500">Invoice not found.</p>;

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between print:hidden">
        <Link href="/invoices" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900">
          <ArrowLeft className="h-4 w-4" />
          Back to Invoices
        </Link>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => window.print()} className="gap-1.5">
            <Printer className="h-4 w-4" />
            Print
          </Button>
          <Button onClick={handleDownloadPdf} className="gap-1.5">
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
        </div>
      </div>

      <Card className="border-slate-200/80 rounded-2xl print:border-none print:shadow-none">
        <CardContent className="p-8 space-y-6">
          <div className="flex justify-between items-start border-b border-slate-100 pb-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{invoice.invoiceNumber}</h1>
              <p className="text-xs font-semibold text-indigo-600 mt-1">{invoice.status}</p>
            </div>
            <div className="text-right text-sm text-slate-600">
              <p>Issued: {formatDate(invoice.issueDate)}</p>
              <p>Due: {formatDate(invoice.dueDate)}</p>
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Bill To</p>
            <p className="text-base font-semibold text-slate-900 mt-1">{invoice.client?.fullName}</p>
            <p className="text-sm text-slate-500">{invoice.client?.email}</p>
          </div>

          <div className="border-t border-b border-slate-100 py-4 space-y-2">
            {invoice.lineItems?.map((item: any, idx: number) => (
              <div key={idx} className="flex justify-between text-sm">
                <span className="text-slate-700">
                  {item.description} <span className="text-slate-400">x{item.quantity}</span>
                </span>
                <span className="font-semibold text-slate-900">
                  {formatCurrency(item.quantity * item.unitPrice)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-1.5 text-sm text-right">
            <p className="text-slate-500">Subtotal: {formatCurrency(invoice.subtotal)}</p>
            <p className="text-slate-500">Tax: {formatCurrency(invoice.taxAmount)}</p>
            <p className="text-slate-500">Discount: -{formatCurrency(invoice.discountAmount)}</p>
            <p className="text-lg font-bold text-slate-900 pt-2">Total: {formatCurrency(invoice.total)}</p>
            <p className="text-sm font-semibold text-emerald-600">Paid: {formatCurrency(invoice.paidAmount)}</p>
            <p className="text-base font-bold text-amber-700">Balance Due: {formatCurrency(invoice.balance)}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
