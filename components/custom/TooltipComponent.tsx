import * as React from "react";
import { Tooltip } from "radix-ui";


interface TooltipComponentProps {
  children: React.ReactNode;
  content: React.ReactNode;
  side?: "top" | "bottom" | "left" | "right";
  className?: string;
}

const TooltipComponent: React.FC<TooltipComponentProps> = ({ children, content, side = "top", className = "" }) => {
	return (
		<Tooltip.Provider>
			<Tooltip.Root>
				<Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
				<Tooltip.Portal>
					<Tooltip.Content className={`TooltipContent ${className}`} side={side} sideOffset={5}>
						{content}
						<Tooltip.Arrow className="TooltipArrow" />
					</Tooltip.Content>
				</Tooltip.Portal>
			</Tooltip.Root>
		</Tooltip.Provider>
	);
};

export default TooltipComponent;
