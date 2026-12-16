import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import SkillLibrary from '../app/skill/SkillLibrary';
import { SKILL_TEMPLATES, filterSkillTemplates, formatSkillInstructions, formatSkillMarkdown } from '../data/skill-templates';

afterEach(cleanup);

describe('Video skills', () => {
  it('keeps unique download names and finds Vietnamese titles without accents', () => {
    expect(new Set(SKILL_TEMPLATES.map(({ id }) => id)).size).toBe(SKILL_TEMPLATES.length);
    const videos = filterSkillTemplates('video', '');
    expect(videos.map(({ id }) => id)).toContain('viet-kich-ban-video');
    expect(filterSkillTemplates('video', 'bien anh thanh video')).toEqual(filterSkillTemplates('video', 'Biến ảnh thành video'));
    expect(filterSkillTemplates('video', 'kling')).toContainEqual(expect.objectContaining({ id: 'bien-anh-thanh-video' }));
    for (const video of videos) {
      expect(filterSkillTemplates('all', video.title)).toContain(video);
    }
  });

  it('previews a matching video immediately and prevents stale downloads for empty searches', () => {
    render(<SkillLibrary />);
    const search = screen.getByRole('searchbox');
    fireEvent.change(search, { target: { value: 'email' } });
    fireEvent.click(screen.getByRole('button', { name: 'Tạo video AI' }));
    const videos = filterSkillTemplates('video', '');
    expect(screen.getAllByRole('radio')).toHaveLength(videos.length);
    expect(screen.getByRole('textbox')).toHaveProperty('value', formatSkillMarkdown(videos[0]));
    fireEvent.change(search, { target: { value: 'phu de srt' } });
    expect(screen.getByRole('heading', { name: 'Tạo phụ đề SRT' })).toBeTruthy();
    fireEvent.change(search, { target: { value: 'xyz-no-match' } });
    expect(screen.queryByRole('button', { name: 'Tải ZIP' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Xóa bộ lọc' }));
    expect(screen.getAllByRole('radio')).toHaveLength(SKILL_TEMPLATES.length);
  });

  it('shows the selected skill in the correct format for each platform', () => {
    render(<SkillLibrary />);
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'video' } });
    fireEvent.click(screen.getByRole('radio', { name: /Remotion/ }));
    const [skill] = filterSkillTemplates('video', 'remotion');
    expect(screen.getByRole('textbox')).toHaveProperty('value', formatSkillMarkdown(skill));
    for (const name of ['Gemini', 'ChatGPT']) {
      fireEvent.mouseDown(screen.getByRole('tab', { name }), { button: 0 });
      expect(screen.getByRole('textbox')).toHaveProperty('value', formatSkillInstructions(skill));
      expect(Boolean(screen.queryByRole('button', { name: 'Tải SKILL.md' }))).toBe(name === 'Gemini');
    }
  });
});
