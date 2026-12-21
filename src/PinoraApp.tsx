import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Plus, Home, LayoutGrid, Users, Archive, Trash2, Search,
  Image as ImageIcon, Video, FileText, Link as LinkIcon,
  CheckSquare, Bell, Sparkles, Crown, MoreHorizontal, X, Check,
  Play, ExternalLink, RotateCcw, Menu, UploadCloud, Pin, Star,
  FolderPlus, Clock, Bookmark, Layers, ChevronRight, AlertCircle,
} from 'lucide-react';

export type ItemType = 'image' | 'video' | 'file' | 'link' | 'task';
export interface ChecklistItem { id: string; text: string; done: boolean; }
export interface BoardItem {
  id: string; title: string; type: ItemType;
  url?: string; note?: string; sizeMB?: number; createdAt: string;
}
export interface Board {
  id: string; title: string; subtitle: string; icon: string;
  coverImages: string[];
  layoutType: 'hero' | 'collage4' | 'video' | 'single' | 'collage3' | 'media' | 'portrait';
  badgeText?: string; videoDuration?: string;
  fileCard?: { name: string; size: string };
  updatedAt: string; pinned?: boolean; starred?: boolean;
  shared?: boolean; archived?: boolean; trashed?: boolean;
  collaborators?: number; items: BoardItem[]; checklist: ChecklistItem[];
}
export type NavSection = 'home' | 'boards' | 'shared' | 'archive' | 'trash';
export type FilterType = 'all' | ItemType;

const STORAGE_KEY = 'pinora_boards_th_v2';
const storageService = {
  loadBoards(): Board[] | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Board[]) : null;
    } catch { return null; }
  },
  saveBoards(boards: Board[]) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(boards)); } catch {}
  },
};

const INITIAL_BOARDS: Board[] = [
  {
    id: 'b-game-dev', title: 'ไอเดียพัฒนาเกม', subtitle: '24 รายการ • อัปเดต 2 ชม. ที่แล้ว',
    icon: '🎮', layoutType: 'hero', badgeText: 'ฝันให้ใหญ่',
    coverImages: ['https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=900&q=80'],
    updatedAt: '2 ชม. ที่แล้ว', pinned: true, collaborators: 2,
    items: [
      { id: 'i1', title: 'ภาพ Concept Art ปราสาทลอยฟ้า', type: 'image', sizeMB: 4.2, createdAt: '2026-12-21' },
      { id: 'i2', title: 'อ้างอิงระบบต่อสู้ RPG', type: 'link', url: 'https://example.com/game-dev', createdAt: '2026-12-20' },
      { id: 'i3', title: 'ไฟล์เสียงบรรยากาศป่า', type: 'file', sizeMB: 18.5, createdAt: '2026-12-19' },
    ],
    checklist: [
      { id: 'c1', text: 'ทำต้นแบบฉาก (Prototype scene)', done: true },
      { id: 'c2', text: 'ปรับสมดุลระบบการเล่น', done: true },
      { id: 'c3', text: 'เตรียม Asset สำหรับทดลองเล่น', done: false },
    ],
  },
  {
    id: 'b-travel', title: 'ลิสต์ที่เที่ยวในฝัน', subtitle: '18 รายการ • อัปเดต 1 วันที่แล้ว',
    icon: '✈️', layoutType: 'collage4',
    coverImages: [
      'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1478436127897-769e1b3f0f36?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1490806843957-31f4c9a91c65?auto=format&fit=crop&w=600&q=80',
    ],
    updatedAt: '1 วันที่แล้ว', shared: true,
    items: [
      { id: 'i4', title: 'แพลนเที่ยวเกียวโต 5 วัน 4 คืน', type: 'file', sizeMB: 2.1, createdAt: '2026-12-20' },
      { id: 'i5', title: 'รีวิวที่พักวิวฟูจิ', type: 'link', url: 'https://example.com/fuji', createdAt: '2026-12-18' },
    ],
    checklist: [
      { id: 'c4', text: 'จองตั๋วเครื่องบินไป-กลับ', done: true },
      { id: 'c5', text: 'เช็กลิสต์ร้านอาหารแนะนำ', done: false },
    ],
  },
  {
    id: 'b-study', title: 'เรียนรู้และพัฒนาตัวเอง', subtitle: '32 รายการ • อัปเดต 1 วันที่แล้ว',
    icon: '📚', layoutType: 'video', videoDuration: '12:34',
    coverImages: ['https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=900&q=80'],
    updatedAt: '1 วันที่แล้ว',
    items: [
      { id: 'i7', title: 'สรุป Clean Code Best Practices', type: 'video', sizeMB: 120, createdAt: '2026-12-20' },
      { id: 'i8', title: 'ชีทสรุป TypeScript ขั้นสูง', type: 'file', sizeMB: 1.8, createdAt: '2026-12-19' },
    ],
    checklist: [
      { id: 'c6', text: 'อ่านบทความสรุปแนวคิดหลัก', done: true },
      { id: 'c7', text: 'ดูวิดีโอสอนจนจบตอน', done: false },
      { id: 'c8', text: 'จดโน้ตสำคัญเก็บเข้าคลัง', done: false },
    ],
  },
  {
    id: 'b-work', title: 'โปรเจกต์ที่ทำงาน', subtitle: '20 รายการ • อัปเดต 3 วันที่แล้ว',
    icon: '💼', layoutType: 'single',
    coverImages: ['https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80'],
    updatedAt: '3 วันที่แล้ว', starred: true, shared: true, collaborators: 1,
    items: [
      { id: 'i10', title: 'ไฟล์สไลด์นำเสนอลูกค้า Q1', type: 'file', sizeMB: 14.5, createdAt: '2026-12-18' },
      { id: 'i11', title: 'ลิงก์ Figma ระบบดีไซน์', type: 'link', url: 'https://figma.com', createdAt: '2026-12-17' },
    ],
    checklist: [
      { id: 'c9', text: 'ออกแบบ UI Mockup หน้าหลัก', done: true },
      { id: 'c10', text: 'ตรวจงานร่วมกับทีมพัฒนา', done: false },
      { id: 'c11', text: 'เตรียมสไลด์สำหรับนำเสนอ', done: false },
    ],
  },
  {
    id: 'b-ideas', title: 'ไอเดียและแรงบันดาลใจ', subtitle: '67 รายการ • อัปเดต 3 วันที่แล้ว',
    icon: '💡', layoutType: 'collage3',
    coverImages: [
      'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=600&q=80',
    ],
    updatedAt: '3 วันที่แล้ว',
    items: [
      { id: 'i13', title: 'โทนสีพาสเทลสำหรับงานเว็บ', type: 'image', sizeMB: 1.9, createdAt: '2026-12-18' },
      { id: 'i14', title: 'ตัวอย่าง Glassmorphism UI', type: 'link', url: 'https://example.com/glass', createdAt: '2026-12-15' },
    ],
    checklist: [
      { id: 'c12', text: 'คัดเลือกโทนสีหลักของโปรเจกต์', done: true },
      { id: 'c13', text: 'รวบรวมฟอนต์ภาษาไทยที่อ่านง่าย', done: true },
    ],
  },
  {
    id: 'b-media', title: 'คอลเลกชันสื่อ', subtitle: '42 รายการ • อัปเดต 4 วันที่แล้ว',
    icon: '🎬', layoutType: 'media', videoDuration: '0:45',
    fileCard: { name: 'Project.zip', size: '24 MB' },
    coverImages: [
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=600&q=80',
    ],
    updatedAt: '4 วันที่แล้ว',
    items: [
      { id: 'i15', title: 'วิดีโอ B-Roll ทะเลและภูเขา', type: 'video', sizeMB: 85.2, createdAt: '2026-12-17' },
      { id: 'i16', title: 'Project.zip (ไฟล์สำรอง)', type: 'file', sizeMB: 24.0, createdAt: '2026-12-17' },
    ],
    checklist: [{ id: 'c14', text: 'จัดหมวดหมู่ไฟล์วิดีโอตามปี', done: false }],
  },
  {
    id: 'b-personal', title: 'ชีวิตส่วนตัว', subtitle: '28 รายการ • อัปเดต 4 วันที่แล้ว',
    icon: '❤️', layoutType: 'portrait',
    coverImages: ['https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'],
    updatedAt: '4 วันที่แล้ว',
    items: [
      { id: 'i17', title: 'สูตรอาหารสุขภาพทำง่าย', type: 'link', url: 'https://example.com/food', createdAt: '2026-12-16' },
      { id: 'i18', title: 'ตารางออกกำลังกายประจำเดือน', type: 'task', createdAt: '2026-12-15' },
    ],
    checklist: [
      { id: 'c15', text: 'ออกกำลังกาย 30 นาที', done: true },
      { id: 'c16', text: 'กินอาหารที่มีประโยชน์', done: true },
      { id: 'c17', text: 'อ่านหนังสือก่อนนอน', done: false },
      { id: 'c18', text: 'วางแผนทริปเที่ยวครั้งหน้า', done: false },
    ],
