import { useState, useCallback } from 'react';

export const PERSONAS = [
  {
    id: 'analyst',
    label: 'Financial Analyst',
    icon: '◈',
    color: '#60a5fa',
    description: 'Balanced view on fundamentals, valuation, and earnings quality',
    prompt_modifier: 'as an objective sell-side financial analyst focused on fundamentals, valuation multiples, and earnings quality'
  },
  {
    id: 'vc',
    label: 'VC Investor',
    icon: '◉',
    color: '#4ade80',
    description: 'Growth potential, TAM, founder vision, and disruption potential',
    prompt_modifier: 'as a venture capital investor focused on growth potential, total addressable market, competitive moat, and disruptive capability'
  },
  {
    id: 'ma',
    label: 'M&A Advisor',
    icon: '◫',
    color: '#a78bfa',
    description: 'Acquisition targets, synergies, deal structure, and valuation',
    prompt_modifier: 'as an M&A investment banker focused on strategic fit, synergies, deal multiples, and whether this company is an acquirer or acquisition target'
  },
  {
    id: 'short',
    label: 'Short Seller',
    icon: '◐',
    color: '#f87171',
    description: 'Overvaluation, red flags, accounting issues, and catalysts for decline',
    prompt_modifier: 'as a short-seller focused on overvaluation, accounting irregularities, competitive threats, and negative catalysts'
  },
  {
    id: 'consultant',
    label: 'Strategy Consultant',
    icon: '◑',
    color: '#f5a623',
    description: 'Operational efficiency, market strategy, and organizational health',
    prompt_modifier: 'as a McKinsey-style strategy consultant focused on operational efficiency, strategic positioning, organizational capability, and transformation opportunities'
  },
];

export function usePersona() {
  const [activePersona, setActivePersona] = useState('analyst');

  const getPersona = useCallback((id) => PERSONAS.find(p => p.id === id) || PERSONAS[0], []);
  const currentPersona = getPersona(activePersona);

  return { activePersona, setActivePersona, currentPersona, PERSONAS, getPersona };
}
