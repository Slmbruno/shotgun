# Figma Design System Structure Guide

This document provides comprehensive guidelines for structuring and using the Shotgun Figma design system (`📚 sg_LibraryShadcn`) with Figma MCP in Cursor.

## Table of Contents

1. [Figma MCP Setup](#figma-mcp-setup)
2. [Design Token Structure](#design-token-structure)
3. [Variable Mapping](#variable-mapping)
4. [Component Organization](#component-organization)
5. [Naming Conventions](#naming-conventions)
6. [Codebase Mapping](#codebase-mapping)
7. [Practical Examples](#practical-examples)
8. [Quick Reference](#quick-reference)

---

## Figma MCP Setup

### Prerequisites

- Figma Desktop App installed and running
- Cursor IDE with MCP support enabled

### Configuration Steps

1. **Enable Figma MCP Server in Figma Desktop**
   - Open Figma Desktop App
   - Go to Settings → Plugins → Enable MCP Server
   - Copy the server URL (typically `http://127.0.0.1:3845/mcp`)

2. **Configure Cursor**
   - Open Cursor Settings
   - Navigate to Features → MCP
   - Click "+ Add New MCP Server"
   - Enter the Figma MCP server URL
   - Save configuration

3. **Alternative: Remote MCP Server**
   - If using Figma in browser, use remote server: `https://mcp.figma.com/mcp`
   - Add this URL to Cursor's MCP settings

### Verifying Setup

Once configured, you can use Figma MCP tools in Cursor:
- `get_design_context` - Extract design tokens and generate code
- `get_variable_defs` - Get variable definitions
- `get_metadata` - Get structure overview
- `get_screenshot` - Generate screenshots

---

## Design Token Structure

The Shotgun design system uses a hierarchical naming structure for variables, organized by category and purpose.

### Variable Organization Principles

1. **Namespacing**: Variables are prefixed with their category (e.g., `base/`, `spacing/`, `typography/`)
2. **Hierarchical Structure**: Nested organization for related tokens (e.g., `typography/base sizes/small/font-size`)
3. **Semantic Naming**: Names reflect purpose, not values (e.g., `base/primary` not `base/green`)
4. **Consistency**: Follow established patterns across all variable types

---

## Variable Mapping

### Color Variables

Figma variables map to CSS custom properties used throughout the codebase.

#### Base Colors

| Figma Variable | CSS Variable | Hex Value | Usage |
|---------------|--------------|-----------|-------|
| `base/foreground` | `--foreground` | `#fcfcfc` | Primary text color |
| `base/foreground-secundary` | `--foreground-secondary` | `#cacbd3` | Secondary text color |
| `base/foreground-tertiary` | `--foreground-tertiary` | `#838790` | Tertiary text color |
| `base/background` | `--background` | `#070808` | Main background color |
| `base/card` | `--card` | `#0e0f11` | Card background |
| `base/accent` | `--accent` | `#131416` | Accent backgrounds |

#### Primary Colors

| Figma Variable | CSS Variable | Hex Value | Usage |
|---------------|--------------|-----------|-------|
| `base/primary` | `--primary` | `#abed5a` | Primary brand color |
| `base/primary-green` | `--primary-green` | `#18a97c` | Green variant |
| `base/primary-red` | `--primary-red` | `#eb5070` | Red variant |
| `base/primary-foreground` | `--primary-foreground` | `#070808` | Text on primary |

#### Semantic Colors

| Figma Variable | CSS Variable | Hex Value | Usage |
|---------------|--------------|-----------|-------|
| `base/positive` | `--positive` | `#35d96c` | Success states |
| `base/destructive` | `--destructive` | `#f14c88` | Error/destructive actions |
| `base/border` | `--border` | `#23252a` | Default borders |
| `base/border-subtle` | `--border-subtle` | `#1e2124` | Subtle borders |
| `base/secundary-border` | `--border-secondary` | `#282932` | Secondary borders |

#### Opacity Variants

Figma includes opacity variants for colors:
- `positive/positive-10%` → `#35d96c1a` (10% opacity)
- `positive/positive-20%` → `#35d96c33` (20% opacity)
- `positive/positive-60%` → `#35d96c99` (60% opacity)
- `destructive/destructive-10%` → `#f14c881a` (10% opacity)
- `destructive/destructive-30%` → `#f14c884d` (30% opacity)
- `foreground/foreground-06%` → `#fcfcfc0f` (6% opacity)
- `foreground/foreground-10%` → `#fcfcfc1a` (10% opacity)

### Spacing Variables

Spacing variables follow Tailwind's spacing scale (multiples of 4px):

| Figma Variable | Value | Tailwind Class | Usage |
|---------------|-------|---------------|-------|
| `spacing/0` | `0px` | `p-0`, `m-0` | No spacing |
| `spacing/0-5` | `2px` | `p-0.5`, `m-0.5` | Minimal spacing |
| `spacing/1` | `4px` | `p-1`, `m-1` | Small spacing |
| `spacing/1-5` | `6px` | `p-1.5`, `m-1.5` | Small-medium spacing |
| `spacing/2` | `8px` | `p-2`, `m-2` | Base spacing unit |
| `spacing/2-5` | `10px` | `p-2.5`, `m-2.5` | Medium spacing |
| `spacing/3` | `12px` | `p-3`, `m-3` | Medium spacing |
| `spacing/3-5` | `14px` | `p-3.5`, `m-3.5` | Medium-large spacing |
| `spacing/4` | `16px` | `p-4`, `m-4` | Large spacing |
| `spacing/5` | `20px` | `p-5`, `m-5` | Extra large spacing |
| `spacing/6` | `24px` | `p-6`, `m-6` | 2x large spacing |
| `spacing/7` | `28px` | `p-7`, `m-7` | 3x large spacing |

### Typography Variables

#### Font Families

| Figma Variable | Value | CSS Usage |
|---------------|-------|-----------|
| `typography/font family/font-sans` | `Geist` | `font-sans` |
| `typography/font family/font-mono` | `Geist Mono` | `font-mono` |

#### Font Sizes

| Figma Variable | Value | Tailwind Class | Usage |
|---------------|-------|---------------|-------|
| `typography/base sizes/extra small/font-size` | `12px` | `text-xs` | Small labels, captions |
| `typography/base sizes/small/font-size` | `14px` | `text-sm` | Body text, buttons |
| `typography/base sizes/2x large/font-size` | `24px` | `text-2xl` | Headings |

#### Font Weights

| Figma Variable | Value | Tailwind Class | Usage |
|---------------|-------|---------------|-------|
| `font/weight/normal` | `400` | `font-normal` | Regular text |
| `font/weight/medium` | `500` | `font-medium` | Medium emphasis |
| `font/weight/semibold` | `600` | `font-semibold` | Strong emphasis |
| `font/weight/bold` | `700` | `font-bold` | Bold text |

#### Line Heights

Line heights are paired with font sizes:
- `typography/base sizes/extra small/line-height` → `16px` (1.33)
- `typography/base sizes/small/line-height` → `20px` (1.43)
- `typography/base sizes/2x large/line-height` → `32px` (1.33)

#### Typography Tokens

Complete typography tokens combine family, size, weight, and line height:

| Figma Token | Description |
|------------|-------------|
| `Geist/extra small/leading-normal/regular` | Geist, 12px, 400 weight, 16px line-height |
| `Geist/extra small/leading-normal/medium` | Geist, 12px, 500 weight, 16px line-height |
| `Geist/extra small/leading-normal/semibold` | Geist, 12px, 600 weight, 16px line-height |
| `Geist/extra small/leading-normal/bold` | Geist, 12px, 700 weight, 16px line-height |
| `Geist/extra small/leading-none/regular` | Geist, 12px, 400 weight, 1 line-height |
| `Geist/extra small/leading-none/medium` | Geist, 12px, 500 weight, 1 line-height |
| `Geist/small/leading-normal/regular` | Geist, 14px, 400 weight, 20px line-height |
| `Geist/small/leading-normal/medium` | Geist, 14px, 500 weight, 20px line-height |
| `Geist/2x large/leading-normal/semibold` | Geist, 24px, 600 weight, 32px line-height |

### Border Radius Variables

| Figma Variable | Value | Tailwind Class | Usage |
|---------------|-------|---------------|-------|
| `border radius/sm` | `2px` | `rounded-sm` | Small radius |
| `border radius/default` | `4px` | `rounded` | Default radius |
| `border radius/md` | `6px` | `rounded-md` | Medium radius |
| `border radius/lg` | `8px` | `rounded-lg` | Large radius |
| `border radius/xl` | `12px` | `rounded-xl` | Extra large radius |
| `border radius/full` | `9999px` | `rounded-full` | Fully rounded (pills, circles) |

### Width/Height Variables

#### Width Tokens

| Figma Variable | Value | Tailwind Class | Usage |
|---------------|-------|---------------|-------|
| `width/w-2` | `8px` | `w-2` | Small width |
| `width/w-2,5` | `10px` | `w-2.5` | Small-medium width |
| `width/w-3` | `12px` | `w-3` | Medium width |
| `width/w-4` | `16px` | `w-4` | Base width |
| `width/w-6` | `24px` | `w-6` | Large width |
| `width/w-8` | `32px` | `w-8` | Extra large width |

#### Height Tokens

| Figma Variable | Value | Tailwind Class | Usage |
|---------------|-------|---------------|-------|
| `height/h-2` | `8px` | `h-2` | Small height |
| `height/h-3` | `12px` | `h-3` | Medium height |
| `height/h-4` | `16px` | `h-4` | Base height |
| `height/h-7` | `28px` | `h-7` | Large height |
| `height/h-8` | `32px` | `h-8` | Extra large height |

### Shadow Variables

| Figma Variable | Description |
|---------------|-------------|
| `shadow/base` | Drop shadow with multiple layers: `0 1px 2px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.1)` |

### Border Width Variables

| Figma Variable | Value | Tailwind Class |
|---------------|-------|---------------|
| `border-width/border-1` | `1px` | `border` |

### Opacity Variables

| Figma Variable | Value | Usage |
|---------------|-------|-------|
| `opacity/opacity-100` | `100%` | Fully opaque |

### Special Tokens

#### Protocol Tokens
- `Protocol/Pumpdotfun` - Protocol identifier

#### Token Colors
- `Token/Bitcoin` → `#F7931A`
- `Token/Ethereum` → `#AABCFA`
- `Token/Solana` → `#30DD9F`

---

## Component Organization

### Component Naming Convention

Components in Figma should follow a hierarchical naming structure:

#### Base Components
- Use PascalCase: `Button`, `Badge`, `Card`, `Input`
- Match React component names exactly

#### Component Variants
- Use forward slash for variants: `Button/Primary`, `Button/Secondary`
- Use descriptive variant names: `Button/Destructive`, `Button/Ghost`

#### Component States
- Append state with hyphen: `Button/Hover`, `Button/Active`, `Button/Disabled`
- Use consistent state names: `Hover`, `Active`, `Disabled`, `Loading`, `Error`

#### Component Sizes
- Append size with hyphen: `Button/Small`, `Button/Medium`, `Button/Large`
- Or use variant properties in Figma for sizes

### Component Structure Example

```
Button/
  ├── Primary/
  │   ├── Default
  │   ├── Hover
  │   ├── Active
  │   └── Disabled
  ├── Secondary/
  │   ├── Default
  │   ├── Hover
  │   └── Disabled
  └── Destructive/
      ├── Default
      └── Hover
```

### Best Practices

1. **Use Figma Variants**: Leverage Figma's variant properties for component states
2. **Auto Layout**: Use auto-layout for responsive components
3. **Component Properties**: Use Figma's component properties for dynamic content
4. **Consistent Spacing**: Use spacing variables, not hardcoded values
5. **Semantic Colors**: Use color variables, not direct hex values

---

## Naming Conventions

### Mapping Figma to Codebase

#### Variable Names
- **Figma**: Uses forward slashes (`base/primary`)
- **CSS**: Uses hyphens (`--primary`)
- **Tailwind**: Uses camelCase in config, kebab-case in classes (`primary`, `bg-primary`)

#### Component Names
- **Figma**: `Button/Primary` → **React**: `Button` component with `variant="primary"` prop
- **Figma**: `Badge/WithBorder` → **React**: `Badge` component with `variant="with-border"` prop

#### Color Names
- **Figma**: `base/foreground-secundary` → **CSS**: `--foreground-secondary` (note: CSS uses correct spelling)
- **Figma**: `base/secundary-border` → **CSS**: `--border-secondary`

### Naming Rules

1. **Consistency**: Use consistent naming patterns across all variables
2. **Semantic**: Names should describe purpose, not appearance
3. **Hierarchical**: Use forward slashes for organization in Figma
4. **Case Sensitivity**: 
   - Figma: PascalCase for components, lowercase with slashes for variables
   - CSS: kebab-case for custom properties
   - React: PascalCase for components, camelCase for props

---

## Codebase Mapping

### CSS Variables Location

Design tokens are defined in:
- **File**: [`apps/nextjs/src/app/styles/themes.css`](../apps/nextjs/src/app/styles/themes.css)
- **Structure**: CSS custom properties in `:root` and `.dark` selectors
- **Usage**: Referenced via `var(--variable-name)` in CSS

### Tailwind Configuration

Design tokens are mapped to Tailwind in:
- **File**: [`tooling/tailwind/base.ts`](../tooling/tailwind/base.ts)
- **Structure**: Tailwind theme extension with color, spacing, and typography mappings
- **Usage**: Tailwind utility classes (e.g., `bg-primary`, `text-foreground`)

### Component Structure

Components follow shadcn/ui patterns:
- **Location**: `apps/nextjs/src/components/ui/`
- **Pattern**: Variant-based components using `class-variance-authority`
- **Example**: `Button.tsx` uses `buttonVariants` with variant props

### Mapping Flow

```
Figma Variables
    ↓
CSS Custom Properties (themes.css)
    ↓
Tailwind Config (base.ts)
    ↓
React Components (components/ui/)
```

### Example: Primary Color Flow

1. **Figma**: `base/primary` = `#abed5a`
2. **CSS**: `--primary: hsla(87 80% 64% / 1);` (in `.dark` selector)
3. **Tailwind**: `primary: { DEFAULT: "var(--primary)" }`
4. **Component**: `className="bg-primary"` or `bg-primary`

---

## Practical Examples

### Example 1: Extracting Variables from Figma

When working with a Figma design system node:

```typescript
// Node ID from URL: 16111:24425
// URL format: https://www.figma.com/design/{fileKey}/{fileName}?node-id={nodeId}

// Using Figma MCP in Cursor:
// 1. Select node in Figma Desktop
// 2. Use get_variable_defs with node ID
// 3. Get all variable definitions for that node
```

### Example 2: Using Variables in Code

#### CSS Usage
```css
.button-primary {
  background-color: var(--primary);
  color: var(--primary-foreground);
  padding: var(--spacing-4); /* Maps to spacing/4 = 16px */
  border-radius: var(--border-radius-default); /* Maps to border radius/default = 4px */
}
```

#### Tailwind Usage
```tsx
<button className="bg-primary text-primary-foreground p-4 rounded">
  Click me
</button>
```

#### React Component with Variants
```tsx
import { cva } from "class-variance-authority"

const buttonVariants = cva(
  "rounded-md font-medium transition-colors",
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground hover:opacity-90",
        secondary: "bg-secondary text-secondary-foreground",
      },
      size: {
        sm: "h-8 px-3 text-sm", // Uses spacing/3 = 12px
        default: "h-9 px-4 py-2", // Uses spacing/4 = 16px
        lg: "h-12 px-8", // Uses spacing/8 = 32px
      },
    },
  }
)
```

### Example 3: Component Generation from Figma

When using `get_design_context` with a Figma component:

1. **Select component** in Figma Desktop (e.g., `Button/Primary`)
2. **Extract design context** using MCP tool
3. **Generate code** based on:
   - Variables used in the component
   - Component structure and layout
   - Typography tokens applied
   - Color tokens applied

### Example 4: Node ID Extraction

Figma URLs contain node IDs that can be extracted:

```
URL: https://www.figma.com/design/uvkRrveCsw7MCLKLjTVbF8/📚-sg_LibraryShadcn?node-id=16111-24425

Extracted Node ID: 16111:24425
Format for MCP: Use colon separator (16111:24425)
```

### Example 5: Variable Reference Chain

Tracing a variable from Figma to usage:

1. **Figma**: `base/primary` variable defined
2. **MCP Extract**: `get_variable_defs` returns `{"base/primary":"#abed5a"}`
3. **CSS**: Maps to `--primary` in `themes.css`
4. **Tailwind**: Maps to `primary.DEFAULT` in `base.ts`
5. **Component**: Used as `bg-primary` class

---

## Quick Reference

### Checklist: Setting Up a New Design System

- [ ] Create Figma file with clear structure
- [ ] Organize variables by category (base, spacing, typography, etc.)
- [ ] Use consistent naming conventions
- [ ] Create component library with variants
- [ ] Document variable mappings
- [ ] Set up CSS custom properties
- [ ] Configure Tailwind theme extension
- [ ] Test variable usage in components
- [ ] Document component patterns
- [ ] Set up Figma MCP server
- [ ] Configure Cursor MCP integration

### Common Patterns

#### ✅ Good Patterns

- **Organized Variables**: `base/primary`, `spacing/4`, `typography/base sizes/small/font-size`
- **Component Variants**: `Button/Primary`, `Button/Secondary`
- **Semantic Names**: `base/foreground` not `base/white`
- **Consistent Spacing**: Always use spacing variables

#### ❌ Anti-Patterns

- **Hardcoded Values**: Using `#abed5a` directly instead of `base/primary`
- **Inconsistent Naming**: Mixing `primary` and `Primary` in same category
- **Missing Variants**: Not creating hover/active states for interactive components
- **Direct Hex Colors**: Not using color variables

### Troubleshooting

#### Issue: Variables not appearing in MCP

**Solution**: 
- Ensure Figma Desktop app is open
- Verify the design system file is the active tab
- Check that MCP server is enabled in Figma settings
- Verify Cursor MCP configuration

#### Issue: Variable names don't match codebase

**Solution**:
- Check variable mapping table in this document
- Verify CSS variable names in `themes.css`
- Ensure Tailwind config references correct CSS variables
- Note spelling differences (e.g., `secundary` in Figma vs `secondary` in CSS)

#### Issue: Components not generating correctly

**Solution**:
- Ensure component uses Figma variables, not hardcoded values
- Verify component has proper naming structure
- Check that all required variants exist
- Use auto-layout for proper structure extraction

#### Issue: Colors look different in code vs Figma

**Solution**:
- Verify color mode (light vs dark) matches
- Check CSS variable mapping in `themes.css`
- Ensure Tailwind config uses correct CSS variables
- Verify opacity values are correctly mapped

### Figma URL Format

```
https://www.figma.com/design/{fileKey}/{fileName}?node-id={nodeId}
```

**Example**:
```
https://www.figma.com/design/uvkRrveCsw7MCLKLjTVbF8/📚-sg_LibraryShadcn?node-id=16111-24425
```

**Extracting Node ID**:
- Format in URL: `16111-24425` (hyphen)
- Format for MCP: `16111:24425` (colon)

### MCP Tool Reference

| Tool | Purpose | Usage |
|------|---------|-------|
| `get_design_context` | Extract design tokens and generate code | Use with node ID or selected node |
| `get_variable_defs` | Get variable definitions | Use to see all variables for a node |
| `get_metadata` | Get structure overview | Use to understand component hierarchy |
| `get_screenshot` | Generate screenshot | Use for documentation or reference |
| `create_design_system_rules` | Generate design system rules | Use to create documentation prompts |

### File References

- **CSS Variables**: [`apps/nextjs/src/app/styles/themes.css`](../apps/nextjs/src/app/styles/themes.css)
- **Tailwind Config**: [`tooling/tailwind/base.ts`](../tooling/tailwind/base.ts)
- **Component Config**: [`packages/ui/components.json`](../packages/ui/components.json)
- **Figma Design System**: [📚 sg_LibraryShadcn](https://www.figma.com/design/uvkRrveCsw7MCLKLjTVbF8/%F0%9F%93%9A-sg_LibraryShadcn)

---

## Additional Resources

- [Figma Variables Documentation](https://help.figma.com/hc/en-us/articles/15339657135383)
- [Figma MCP Setup Guide](https://help.figma.com/hc/en-us/articles/35281186390679)
- [Tailwind CSS Custom Properties](https://tailwindcss.com/docs/customizing-colors#using-css-variables)
- [shadcn/ui Components](https://ui.shadcn.com/)

---

*Last updated: Based on design system analysis from `📚 sg_LibraryShadcn`*

