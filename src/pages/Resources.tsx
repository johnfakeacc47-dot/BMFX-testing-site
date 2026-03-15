import React from 'react';
import { Layout } from '../components/Layout';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';

export function Resources() {
  const resources = [
    { title: 'BMFX Trading Journal', type: 'Spreadsheet', icon: FileSpreadsheet, size: '156 KB' },
    { title: 'Risk Management Calculator', type: 'Spreadsheet', icon: FileSpreadsheet, size: '89 KB' },
    { title: 'Daily Routine Checklist', type: 'PDF', icon: FileText, size: '1.2 MB' },
    { title: 'Market Structure Guide', type: 'PDF', icon: FileText, size: '4.5 MB' },
  ];

  return (
    <Layout>
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Resource Vault</h1>
        <p className="text-zinc-600 dark:text-zinc-400 mb-8">Downloadable tools, templates, and cheat sheets.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {resources.map((res, i) => (
            <div key={i} className="flex items-center justify-between p-5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl hover:border-zinc-300 dark:border-zinc-700 transition-colors group cursor-pointer">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white dark:bg-zinc-950 rounded-xl group-hover:bg-zinc-100 dark:bg-zinc-800 transition-colors">
                  <res.icon size={24} className="text-[#9CD5FF] dark:text-emerald-500" />
                </div>
                <div>
                  <h3 className="font-bold">{res.title}</h3>
                  <p className="text-sm text-zinc-500 dark:text-zinc-500">{res.type} • {res.size}</p>
                </div>
              </div>
              <button className="p-2 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors">
                <Download size={20} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
