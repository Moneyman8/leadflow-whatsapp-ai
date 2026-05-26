"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { MessageSquare, Users, Settings2, Activity, Phone } from "lucide-react";

interface Lead {
  id: number;
  name: string;
  email: string;
  phone: string;
  company: string;
  status: string;
  source: string;
}

export default function Dashboard() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [llmEnabled, setLlmEnabled] = useState(false);

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      const response = await axios.get("http://localhost:8000/leads");
      setLeads(response.data);
    } catch (error) {
      console.error("Failed to fetch leads", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 p-6 md:p-12">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">Lead Control Center</h1>
            <p className="text-zinc-500 dark:text-zinc-400 mt-1">Manage inbound leads and WhatsApp automated flows.</p>
          </div>
          <div className="flex items-center space-x-4 bg-white dark:bg-zinc-900 px-4 py-2 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center space-x-2">
              <div className={`w-2.5 h-2.5 rounded-full ${llmEnabled ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-400'}`}></div>
              <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">LLM Auto-Reply</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" checked={llmEnabled} onChange={() => setLlmEnabled(!llmEnabled)} />
              <div className="w-11 h-6 bg-zinc-200 peer-focus:outline-none rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-zinc-600 peer-checked:bg-blue-600"></div>
            </label>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { label: "Total Leads", value: leads.length.toString(), icon: Users, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-500/10" },
            { label: "Active Conversations", value: "0", icon: MessageSquare, color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-500/10" },
            { label: "WhatsApp Delivered", value: "0", icon: Phone, color: "text-purple-500", bg: "bg-purple-50 dark:bg-purple-500/10" },
            { label: "System Status", value: "Online", icon: Activity, color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-500/10" },
          ].map((stat, i) => (
            <div key={i} className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 flex items-center space-x-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.bg} ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">{stat.label}</p>
                <h3 className="text-2xl font-bold text-zinc-900 dark:text-white">{stat.value}</h3>
              </div>
            </div>
          ))}
        </div>

        {/* Leads Table */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 overflow-hidden">
          <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Recent Inbound Leads</h2>
            <button onClick={fetchLeads} className="p-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors">
              <Activity className="w-5 h-5" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-zinc-50 dark:bg-zinc-800/50 text-xs uppercase tracking-wider text-zinc-500 dark:text-zinc-400 border-b border-zinc-200 dark:border-zinc-800">
                  <th className="p-4 font-medium">Name</th>
                  <th className="p-4 font-medium">Company</th>
                  <th className="p-4 font-medium">Contact</th>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 font-medium">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-zinc-500">Loading leads...</td>
                  </tr>
                ) : leads.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-zinc-500">No leads yet. Submit the form to see them here!</td>
                  </tr>
                ) : (
                  leads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                      <td className="p-4 text-sm font-medium text-zinc-900 dark:text-white">{lead.name}</td>
                      <td className="p-4 text-sm text-zinc-600 dark:text-zinc-400">{lead.company}</td>
                      <td className="p-4 text-sm text-zinc-600 dark:text-zinc-400">
                        <div>{lead.email}</div>
                        <div className="text-xs text-zinc-500">{lead.phone}</div>
                      </td>
                      <td className="p-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                          {lead.status}
                        </span>
                      </td>
                      <td className="p-4 text-sm text-zinc-500 dark:text-zinc-400">{lead.source}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
