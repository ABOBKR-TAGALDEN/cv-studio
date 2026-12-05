import { memo, type ComponentType } from 'react';
import type { CVData, CVDesign, TemplateId } from '../../types/cv';
import { ModernTemplate } from './ModernTemplate';
import { ExecutiveTemplate } from './ExecutiveTemplate';
import { CreativeTemplate } from './CreativeTemplate';
import { MinimalTemplate } from './MinimalTemplate';
import { TechTemplate } from './TechTemplate';
import { AtsClassicTemplate, AtsGraduateTemplate, AtsModernTemplate } from './AtsTemplates';

interface CVRendererProps {
  data: CVData;
  design: CVDesign;
}

const TEMPLATES: Record<TemplateId, ComponentType<CVRendererProps>> = {
  'ats-classic': AtsClassicTemplate,
  'ats-modern': AtsModernTemplate,
  'ats-graduate': AtsGraduateTemplate,
  executive: ExecutiveTemplate,
  minimal: MinimalTemplate,
  tech: TechTemplate,
  modern: ModernTemplate,
  creative: CreativeTemplate,
};

/** Renders the CV with the selected template. The wrapper carries `dir` so CSS can adapt to Arabic script. */
export const CVRenderer = memo(function CVRenderer({ data, design }: CVRendererProps) {
  const Template = TEMPLATES[design.template] ?? ModernTemplate;
  return (
    <div className="cv-doc" dir={design.direction}>
      <Template data={data} design={design} />
    </div>
  );
});
