import React from 'react';
import * as Select from '@radix-ui/react-select';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '../lib/utils';

export function TopBar({ experiment, onExperimentChange }: { experiment: string, onExperimentChange: (val: string) => void }) {
  return (
    <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-gray-200 shadow-sm z-10 sticky top-0">
      <div className="flex items-center gap-3 border border-gray-300 rounded-md px-3 py-1.5 shadow-sm text-sm font-medium bg-white hover:bg-gray-50 cursor-pointer">
        <span>Experiments</span>
        <Select.Root value={experiment} onValueChange={onExperimentChange}>
          <Select.Trigger className="inline-flex items-center justify-between rounded px-1 min-w-[120px] text-primary focus:outline-none" aria-label="Experiment">
            <Select.Value />
            <Select.Icon className="text-gray-500">
              <ChevronDown className="h-4 w-4" />
            </Select.Icon>
          </Select.Trigger>
          <Select.Portal>
            <Select.Content position="popper" sideOffset={4} className="overflow-hidden bg-white z-[100] min-w-[220px] rounded-md shadow-lg border border-gray-200">
              <Select.ScrollUpButton className="flex items-center justify-center h-[25px] bg-white text-primary cursor-default">
                <ChevronUp className="h-4 w-4" />
              </Select.ScrollUpButton>
              <Select.Viewport className="p-1">
                <SelectItem value="inertia">Inertia & Friction</SelectItem>
                <SelectItem value="fma">Force & Acceleration</SelectItem>
                <SelectItem value="action_reaction">Action & Reaction</SelectItem>
                <SelectItem value="projectile">Projectile Motion</SelectItem>
                <SelectItem value="pendulum">Pendulum (Energy)</SelectItem>
                <SelectItem value="collisions">Collisions (Momentum)</SelectItem>
                <SelectItem value="orbital">Orbital Mechanics</SelectItem>
                <SelectItem value="spring">Springs (SHM)</SelectItem>
                <SelectItem value="inclined_plane">Inclined Plane</SelectItem>
                <SelectItem value="buoyancy">Buoyancy</SelectItem>
                <SelectItem value="moment_of_inertia">Moment of Inertia</SelectItem>
                <SelectItem value="escape_velocity">Escape Velocity</SelectItem>
              </Select.Viewport>
              <Select.ScrollDownButton className="flex items-center justify-center h-[25px] bg-white text-primary cursor-default">
                <ChevronDown className="h-4 w-4" />
              </Select.ScrollDownButton>
            </Select.Content>
          </Select.Portal>
        </Select.Root>
      </div>
    </div>
  );
}

const SelectItem = React.forwardRef<HTMLDivElement, Select.SelectItemProps>(({ children, className, ...props }, forwardedRef) => {
  return (
    <Select.Item
      className={cn(
        'text-sm text-primary rounded-[3px] flex items-center h-[32px] px-8 relative select-none data-[disabled]:text-gray-400 data-[disabled]:pointer-events-none data-[highlighted]:outline-none data-[highlighted]:bg-primary data-[highlighted]:text-white cursor-pointer',
        className
      )}
      {...props}
      ref={forwardedRef}
    >
      <Select.ItemText>{children}</Select.ItemText>
      <Select.ItemIndicator className="absolute left-2 w-[20px] inline-flex items-center justify-center">
        <Check className="h-4 w-4" />
      </Select.ItemIndicator>
    </Select.Item>
  );
});
